import { type ReactElement, useEffect, useState } from "react";
import { type ScrollViewProps, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { success } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

const HEIGHT = 80;

// The app icon traced as vectors (1024 grid). Each LENGTH is a little over the path length, for the dash.
const HANDLE = "M386 338 V245 C386 172 446 126 524 126 C606 126 662 182 662 262 V320";
const HANDLE_LENGTH = 590;
const BAG = "M262 262 L757 282 L902 772 Q912 832 855 842 L290 912 Q236 918 224 865 L140 800 Q117 786 121 757 Z";
const BAG_LENGTH = 2440;
const G =
  "M750 503 C712 440 648 406 573 406 C447 406 342 505 342 630 C342 745 445 835 575 835 C700 835 793 745 793 645 L793 543 L707 561 C625 590 558 628 507 675 L697 641 C682 705 635 747 572 747 C495 747 435 695 435 625 C435 550 495 497 570 497 C612 497 643 513 662 540 Z";
const G_LENGTH = 2660;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Maps the part of the overall progress between `from` and `to` onto 0..1. */
function phase(value: number, from: number, to: number) {
  "worklet";
  return Math.min(Math.max((value - from) / (to - from), 0), 1);
}

/** The logo drawn in stages: handle and outline, then the colours, then the G. */
function DrawnLogo({ progress, handle }: { progress: SharedValue<number>; handle: string }) {
  const handleLine = useAnimatedProps(() => ({
    strokeDashoffset: HANDLE_LENGTH * (1 - phase(progress.value, 0, 0.3)),
    strokeOpacity: progress.value > 0.01 ? 1 : 0,
  }));
  const bagLine = useAnimatedProps(() => ({
    strokeDashoffset: BAG_LENGTH * (1 - phase(progress.value, 0.08, 0.5)),
    strokeOpacity: progress.value > 0.09 ? 1 : 0,
  }));
  const colours = useAnimatedProps(() => ({ fillOpacity: phase(progress.value, 0.4, 0.62) }));
  const rivets = useAnimatedProps(() => ({ fillOpacity: phase(progress.value, 0.25, 0.4) }));
  const letter = useAnimatedProps(() => ({
    strokeDashoffset: G_LENGTH * (1 - phase(progress.value, 0.55, 0.9)),
    strokeOpacity: progress.value > 0.56 ? 1 : 0,
    fillOpacity: phase(progress.value, 0.86, 1),
  }));

  return (
    <Svg width={56} height={56} viewBox="92 96 840 840">
      <AnimatedPath d={BAG} animatedProps={colours} fill="#10CBE0" />
      <AnimatedPath d={BAG} animatedProps={bagLine} fill="none" stroke="#10CBE0" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={[BAG_LENGTH, BAG_LENGTH]} />
      <AnimatedPath d="M262 262 L668 278 L724 345 L325 397 L225 865 L140 800 Q117 786 121 757 Z" animatedProps={colours} fill="#FFD10A" />
      <AnimatedPath d="M262 262 L225 865 L140 800 Q117 786 121 757 Z" animatedProps={colours} fill="#FDB90A" />
      <AnimatedPath d="M325 397 L724 345 L766 548 L700 720 L385 768 L225 865 Z" animatedProps={colours} fill="#29A303" />
      <AnimatedPath d={G} animatedProps={letter} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" strokeDasharray={[G_LENGTH, G_LENGTH]} />
      <AnimatedPath d={HANDLE} animatedProps={handleLine} fill="none" stroke={handle} strokeWidth={42} strokeLinecap="round" strokeDasharray={[HANDLE_LENGTH, HANDLE_LENGTH]} />
      <AnimatedCircle cx={386} cy={338} r={33} animatedProps={rivets} fill={handle} />
      <AnimatedCircle cx={662} cy={320} r={33} animatedProps={rivets} fill={handle} />
    </Svg>
  );
}

type Props = ScrollViewProps & { top: number; onRefresh?: () => Promise<void>; children: ReactElement | ReactElement[] | (ReactElement | null)[] };

/** Pull to refresh where the Goolmart logo draws itself as you pull. */
export function LogoRefresh({ top, onRefresh, children, ...props }: Props) {
  const [busy, setBusy] = useState(false);
  const scrollY = useSharedValue(0);
  const pull = useSharedValue(0);
  const base = useSharedValue<number | null>(null);
  const draw = useSharedValue(0);
  const loading = useSharedValue(false);
  const reduceMotion = useReducedMotion();
  const c = useThemeColors();

  useEffect(() => () => cancelAnimation(draw), [draw]);

  const refresh = async () => {
    setBusy(true);
    if (reduceMotion) {
      draw.value = 1;
    } else {
      // Finish the drawing started by the pull, then redraw for as long as the reload lasts.
      draw.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(
          250,
          withRepeat(
            withSequence(
              withTiming(0, { duration: 250 }),
              withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.cubic) }),
              withDelay(300, withTiming(1, { duration: 0 })),
            ),
            -1,
          ),
        ),
      );
    }
    try {
      // Without a source to reload yet, the animation just plays for a moment.
      await (onRefresh ? onRefresh() : new Promise<void>((done) => setTimeout(done, 1800)));
      success();
    } finally {
      cancelAnimation(draw);
      // Always close on the complete logo before the page slides back up.
      draw.value = withTiming(1, { duration: 250 });
      pull.value = withDelay(550, withTiming(0, { duration: 300 }, () => {
        loading.value = false;
      }));
      setBusy(false);
    }
  };

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .failOffsetX([-20, 20])
    .onUpdate((e) => {
      if (loading.value) return;
      if (scrollY.value > 0) {
        base.value = null;
        return;
      }
      if (base.value === null) base.value = e.translationY;
      pull.value = Math.min(Math.max((e.translationY - base.value) * 0.5, 0), HEIGHT * 1.5);
      draw.value = Math.min(pull.value / HEIGHT, 1);
    })
    .onFinalize(() => {
      base.value = null;
      if (loading.value) return;
      if (pull.value >= HEIGHT) {
        loading.value = true;
        pull.value = withTiming(HEIGHT, { duration: 200 });
        scheduleOnRN(refresh);
      } else {
        pull.value = withTiming(0, { duration: 250 });
      }
    });

  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: pull.value }] }));
  const shown = useAnimatedStyle(() => ({
    opacity: Math.min(pull.value / 24, 1),
    transform: [{ scale: 0.8 + 0.2 * Math.min(pull.value / HEIGHT, 1) }],
  }));

  return (
    <View style={{ flex: 1, overflow: "hidden" }} className="bg-background">
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityLabel={busy ? "A atualizar" : undefined}
        pointerEvents="none"
        style={[{ position: "absolute", top, left: 0, right: 0, height: HEIGHT, alignItems: "center", justifyContent: "center" }, shown]}
      >
        <DrawnLogo progress={draw} handle={c.foreground} />
      </Animated.View>
      <GestureDetector gesture={Gesture.Simultaneous(pan, Gesture.Native())}>
        <Animated.ScrollView {...props} onScroll={onScroll} scrollEventThrottle={16} bounces={false} overScrollMode="never" style={[{ flex: 1 }, moved]}>
          {children}
        </Animated.ScrollView>
      </GestureDetector>
    </View>
  );
}
