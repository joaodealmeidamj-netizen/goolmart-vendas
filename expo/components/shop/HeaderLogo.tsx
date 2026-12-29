import { Image } from "expo-image";
import { type ComponentRef, useRef } from "react";
import { View } from "react-native";

import { setLogoTarget, useLaunched } from "@/lib/launch";

const SIZE = 48;

/** The bag at the top of the shop; it stays hidden until the launch logo lands on it. */
export function HeaderLogo() {
  const launched = useLaunched();
  const ref = useRef<ComponentRef<typeof View>>(null);
  return (
    <View
      ref={ref}
      className="mx-margin"
      style={{ width: SIZE, height: SIZE, opacity: launched ? 1 : 0 }}
      onLayout={() => ref.current?.measureInWindow((x, y) => setLogoTarget({ x, y, size: SIZE }))}
    >
      <Image source={require("../../assets/icon.png")} style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 4 }} accessibilityLabel="Goolmart" />
    </View>
  );
}
