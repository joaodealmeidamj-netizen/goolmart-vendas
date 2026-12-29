import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { formatPhone, signOut, useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function MoreScreen() {
  const insets = useTabScreenInsets();
  const c = useThemeColors();
  const account = useAccount();
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingHorizontal: space.inset, paddingBottom: insets.bottom }]}>
      <Text accessibilityRole="header" className="pb-item text-[28px] font-bold text-foreground">
        Mais
      </Text>
      {account ? (
        <View className="pb-item">
          <Text className="text-[19px] font-bold text-foreground">{account.name}</Text>
          <Text className="text-[15px] text-muted-foreground">+244 {formatPhone(account.phone)}</Text>
        </View>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.push("/orders")} className="min-h-[56px] flex-row items-center gap-item border-b border-border active:opacity-60">
        <SymbolView {...symbolProps("shippingbox")} size={24} tintColor={c.primary} />
        <Text className="flex-1 text-[17px] text-foreground">Os meus pedidos</Text>
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={signOut} className="min-h-[56px] flex-row items-center gap-item active:opacity-60">
        <SymbolView {...symbolProps("rectangle.portrait.and.arrow.right")} size={24} tintColor={c.destructive} />
        <Text className="text-[17px] text-destructive">Sair</Text>
      </Pressable>
    </ScrollView>
  );
}
