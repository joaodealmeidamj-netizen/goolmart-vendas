import * as Haptics from "expo-haptics";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tabColors, tabs } from "@/lib/tabs";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import { useToastClearance } from "@/lib/toast-clearance";

const HEIGHT = 64;
const move = LinearTransition.duration(220).reduceMotion(ReduceMotion.System);

/** Barra branca em cápsula: o separador ativo abre-se numa pílula com o nome, nas cores da app. */
export function GoolmartTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const colors = useThemeColors();
  const scheme = useAppColorScheme();
  const { accent, accentTint } = tabColors[scheme];
  const { bottom } = useSafeAreaInsets();
  const gap = Math.max(bottom, 12);
  useToastClearance(HEIGHT + 12);

  return (
    <View style={{ backgroundColor: colors.background, paddingHorizontal: 16, paddingTop: 8, paddingBottom: gap }}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: HEIGHT,
          paddingHorizontal: 8,
          borderRadius: HEIGHT / 2,
          backgroundColor: scheme === "dark" ? colors.card : colors.background,
          borderWidth: 1,
          borderColor: colors.border,
          boxShadow: "0 6px 18px rgba(0,0,0,0.10)",
        }}
      >
        {state.routes.map((route, index) => {
          const tab = tabs.find((t) => t.name === route.name);
          if (!tab) return null;
          const focused = state.index === index;
          const badge = descriptors[route.key].options.tabBarBadge;
          const tint = focused ? accent : colors.mutedForeground;

          const onPress = () => {
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              if (Platform.OS !== "web") void Haptics.selectionAsync();
              navigateToTab(route.key);
            }
          };

          return (
            <Animated.View key={route.key} layout={move}>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={badge != null ? `${tab.title}, ${badge} artigos` : tab.title}
                onPress={onPress}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  height: 48,
                  minWidth: 56,
                  paddingHorizontal: focused ? 18 : 12,
                  borderRadius: 24,
                  backgroundColor: focused ? accentTint : "transparent",
                }}
              >
                <View>
                  <SymbolView
                    name={{ ios: focused ? tab.sf.selected : tab.sf.default, android: tab.md, web: tab.web }}
                    tintColor={tint}
                    size={24}
                  />
                  {badge != null ? (
                    <View
                      style={{
                        position: "absolute",
                        top: -6,
                        right: -10,
                        minWidth: 18,
                        height: 18,
                        borderRadius: 9,
                        paddingHorizontal: 4,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: colors.destructive,
                      }}
                    >
                      <Text style={{ color: colors.destructiveForeground, fontSize: 11, fontWeight: "700" }}>{badge}</Text>
                    </View>
                  ) : null}
                </View>
                {focused ? (
                  <Animated.Text
                    entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.3}
                    style={{ color: tint, fontSize: 14, fontWeight: "700" }}
                  >
                    {tab.title}
                  </Animated.Text>
                ) : null}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
