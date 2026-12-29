import { Image } from "expo-image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";

import { useLaunched } from "@/lib/launch";
import { canLock, setLockEnabled, unlock, useLockEnabled } from "@/lib/lock";
import { useThemeColors } from "@/lib/theme";

/** Covers the app until the phone's lock is passed: at launch and each time the app comes back. */
export function AppLock() {
  const c = useThemeColors();
  const enabled = useLockEnabled();
  const launched = useLaunched();
  // Only a lock already on at launch starts closed; switching it on doesn't shut the person out on the spot.
  const [locked, setLocked] = useState(enabled === true);
  const asking = useRef(false);

  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      // If the phone's code was removed there is nothing to ask for, so don't shut the person out.
      if (!(await canLock())) {
        setLockEnabled(false);
        setLocked(false);
      } else if (await unlock("Desbloquear a Goolmart")) setLocked(false);
    } finally {
      asking.current = false;
    }
  }, []);

  useEffect(() => {
    const change = AppState.addEventListener("change", (state) => {
      // Some Android phones put the app in the background to show their own code screen.
      if (state === "background" && enabled && !asking.current) setLocked(true);
      if (state === "active" && locked && launched) ask();
    });
    return () => change.remove();
  }, [enabled, locked, launched, ask]);

  // Ask once at launch, after the logo animation; afterwards on returning, or from the button.
  const asked = useRef(false);
  useEffect(() => {
    if (locked && launched && !asked.current) {
      asked.current = true;
      ask();
    }
  }, [locked, launched, ask]);

  useEffect(() => {
    if (!locked) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => back.remove();
  }, [locked]);

  if (!locked || !enabled) return null;
  return (
    <View accessibilityViewIsModal className="items-center justify-center gap-inset px-margin" style={[StyleSheet.absoluteFill, { backgroundColor: c.background }]}>
      <Image source={require("../../assets/icon.png")} style={{ width: 112, height: 112, borderRadius: 28 }} accessibilityLabel="Goolmart" />
      <Text className="text-[22px] font-bold text-foreground">Goolmart bloqueada</Text>
      <Pressable accessibilityRole="button" onPress={ask} className="min-h-[52px] items-center justify-center rounded-full bg-primary px-group active:opacity-80">
        <Text className="text-[17px] font-bold text-primary-foreground">Desbloquear</Text>
      </Pressable>
    </View>
  );
}
