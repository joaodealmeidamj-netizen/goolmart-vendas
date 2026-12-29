import { Image } from "expo-image";
import { type ComponentRef, useRef } from "react";
import { View } from "react-native";

import { setLogoTarget, useLaunched } from "@/lib/launch";

const HEIGHT = 44;
// The wide logo's proportions; the bag sits at its left and is as tall as the whole picture.
const WIDTH = Math.round(HEIGHT * 3.48);
const BAG_WIDTH = HEIGHT * 0.99;
// The bag fills 80% of the app icon the launch screen flies in.
const ICON = HEIGHT / 0.8;

/** The Goolmart logo at the top of the shop; it stays hidden until the launch logo lands on it. */
export function HeaderLogo() {
  const launched = useLaunched();
  const ref = useRef<ComponentRef<typeof View>>(null);
  return (
    <View
      ref={ref}
      style={{ width: WIDTH, height: HEIGHT, opacity: launched ? 1 : 0 }}
      onLayout={() =>
        ref.current?.measureInWindow((x, y) => setLogoTarget({ x: x + (BAG_WIDTH - ICON) / 2, y: y + (HEIGHT - ICON) / 2, size: ICON }))
      }
    >
      <Image source={require("../../assets/logo-wide.png")} contentFit="contain" style={{ width: WIDTH, height: HEIGHT }} accessibilityLabel="Goolmart" />
    </View>
  );
}
