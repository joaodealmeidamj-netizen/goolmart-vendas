import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text } from "react-native";

import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function MoreScreen() {
  const insets = useTabScreenInsets();
  const c = useThemeColors();
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingHorizontal: space.inset, paddingBottom: insets.bottom }]}>
      <Text accessibilityRole="header" className="pb-item text-[28px] font-bold text-foreground">
        Mais
      </Text>
      <Pressable accessibilityRole="button" onPress={() => router.push("/orders")} className="min-h-[56px] flex-row items-center gap-item border-b border-border active:opacity-60">
        <SymbolView {...symbolProps("shippingbox")} size={24} tintColor={c.primary} />
        <Text className="flex-1 text-[17px] text-foreground">Os meus pedidos</Text>
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </Pressable>
    </ScrollView>
  );
}
