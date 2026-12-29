import { type ReactElement, useState } from "react";
import { type ScrollViewProps, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { success } from "@/lib/haptics";

const HEIGHT = 72;
const LENGTH = 92;
const G = "M34.7 17 A14 14 0 1 0 38 26 L25 29";
const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = ScrollViewProps & { top: number; onRefresh?: () => Promise<void>; children: ReactElement | ReactElement[] | (ReactElement | null)[] };

/** Pull to refresh where the bag's G draws itself as you pull. */
export function LogoRefresh({ top, onRefresh, children, ...props }: Props) {
  const [busy, setBusy] = useState(false);
  const scrollY = useSharedValue(0);
  const pull = useSharedValue(0);
  const base = useSharedValue<number | null>(null);
  const draw = useSharedValue(0);
  const loading = useSharedValue(false);

  const refresh = async () => {
    setBusy(true);
    draw.value = 0;
    draw.value = withRepeat(withTiming(1, { duration: 700 }), -1, false);
    try {
      // Without a source to reload yet, the animation just plays once through.
      await (onRefresh ? onRefresh() : new Promise<void>((done) => setTimeout(done, 1400)));
      success();
    } finally {
      cancelAnimation(draw);
      draw.value = 1;
      pull.value = withTiming(0, { duration: 300 });
      loading.value = false;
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
  const shown = useAnimatedStyle(() => ({ opacity: Math.min(pull.value / 24, 1) }));
  const stroke = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - draw.value) }));

  return (
    <View style={{ flex: 1, overflow: "hidden" }} className="bg-background">
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityLabel={busy ? "A atualizar" : undefined}
        pointerEvents="none"
        style={[{ position: "absolute", top, left: 0, right: 0, height: HEIGHT, alignItems: "center", justifyContent: "center" }, shown]}
      >
        <Svg width={52} height={52} viewBox="0 0 48 48">
          <Path d="M17 10 V8 A7 7 0 0 1 31 8 V10" stroke="#8A8A8A" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M10 9 H38 L45 45 H3 Z" fill="#0A8D00" />
          <AnimatedPath d={G} animatedProps={stroke} stroke="#FFFFFF" strokeWidth={5} strokeDasharray={[LENGTH, LENGTH]} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
      <GestureDetector gesture={Gesture.Simultaneous(pan, Gesture.Native())}>
        <Animated.ScrollView {...props} onScroll={onScroll} scrollEventThrottle={16} bounces={false} overScrollMode="never" style={[{ flex: 1 }, moved]}>
          {children}
        </Animated.ScrollView>
      </GestureDetector>
    </View>
  );
}
