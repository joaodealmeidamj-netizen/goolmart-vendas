import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { finishLaunch, useLaunched, useLogoTarget } from "@/lib/launch";
import { useLockEnabled } from "@/lib/lock";
import { useReduceMotion } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

const SIZE = 180;
const HOLD = 900;
const FLIGHT = 650;

/** The launch screen: the bag appears in the middle, then flies into its place in the shop header. */
export function LaunchSplash() {
  const c = useThemeColors();
  const window = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const header = useLogoTarget();
  // With the lock on, the header is hidden behind the lock screen, so the logo fades instead of flying.
  const target = useLockEnabled() ? null : header;
  const done = useLaunched();
  const root = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState({ x: 0, y: 0, width: window.width, height: window.height });
  const [held, setHeld] = useState(false);

  // The system's launch screen already shows the bag, so it starts visible instead of popping in again.
  const appear = useSharedValue(1);
  const flight = useSharedValue(0);
  const backdrop = useSharedValue(1);
  const fade = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => setHeld(true), HOLD);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!held || done) return;
    const end = () => {
      "worklet";
      scheduleOnRN(finishLaunch);
    };
    if (target && !reduceMotion) {
      backdrop.value = withTiming(0, { duration: FLIGHT });
      flight.value = withTiming(1, { duration: FLIGHT, easing: Easing.inOut(Easing.cubic) }, end);
      return;
    }
    // Nowhere to land (another screen opened first) or Reduce Motion: fade out, after a short wait for the header.
    const timer = setTimeout(
      () => {
        backdrop.value = withTiming(0, { duration: 250 });
        fade.value = withTiming(0, { duration: 250 }, end);
      },
      reduceMotion ? 0 : 600,
    );
    return () => clearTimeout(timer);
  }, [held, done, target, reduceMotion, backdrop, flight, fade]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));
  const logoStyle = useAnimatedStyle(() => {
    const t = flight.value;
    const dx = target ? target.x + target.size / 2 - (frame.x + frame.width / 2) : 0;
    const dy = target ? target.y + target.size / 2 - (frame.y + frame.height / 2) : 0;
    const landing = target ? target.size / SIZE : 1;
    return {
      opacity: Math.min(appear.value, 1) * fade.value,
      transform: [
        { translateX: dx * t },
        { translateY: dy * t },
        { scale: (0.6 + 0.4 * appear.value) * (1 + (landing - 1) * t) },
      ],
    };
  });

  if (done) return null;
  return (
    <View
      ref={root}
      style={[StyleSheet.absoluteFill, styles.center]}
      onLayout={() => {
        SplashScreen.hideAsync().catch(() => {});
        root.current?.measureInWindow((x, y, width, height) => setFrame({ x, y, width, height }));
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.background }, backdropStyle]} />
      <Animated.View style={logoStyle}>
        <Image source={require("../../assets/icon.png")} style={styles.logo} accessibilityLabel="Goolmart" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  // The same corner proportion as the header logo, so the two match when they meet.
  logo: { width: SIZE, height: SIZE, borderRadius: SIZE / 4 },
});
