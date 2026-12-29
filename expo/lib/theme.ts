import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet, type ViewStyle } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#17150e",
    card: "#f5f5f4",
    cardForeground: "#17150e",
    primary: "#1c8200",
    primaryForeground: "#ffffff",
    secondary: "#efefed",
    secondaryForeground: "#17150e",
    muted: "#efefed",
    mutedForeground: "#5f5d57",
    destructive: "#c8102e",
    destructiveForeground: "#ffffff",
    border: "#e5e5e2",
    input: "#efefed",
  },
  dark: {
    background: "#11100c",
    foreground: "#f7f5ee",
    card: "#1c1b16",
    cardForeground: "#f7f5ee",
    primary: "#ffd21f",
    primaryForeground: "#17150e",
    secondary: "#2a2822",
    secondaryForeground: "#f7f5ee",
    muted: "#2a2822",
    mutedForeground: "#a8a59a",
    destructive: "#ff5a4f",
    destructiveForeground: "#17150e",
    border: "#33312a",
    input: "#2a2822",
  },
} as const;

// Idea: every price is a shelf label. The label yellow and its ink are the same in light and dark.
export const brand = { green: "#23a100", cyan: "#00d2eb", blue: "#007fa3", yellow: "#ffd012", black: "#000000" } as const;

export const tag = { fill: "#ffd012", ink: "#17150e" } as const;

// Barlow Condensed, the shelf-label lettering: prices and titles. Loaded in app/_layout.tsx.
export const displayFont = "BarlowCondensed_700Bold";

// Depth of what floats over a picture or the content: two soft shadows of the ink, low and close.
export const lift: ViewStyle = { boxShadow: "0 1px 2px rgba(23, 21, 14, 0.2), 0 4px 10px rgba(23, 21, 14, 0.16)" };

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
