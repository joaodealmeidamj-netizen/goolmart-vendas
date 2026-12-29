import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { EmptyState } from "@/components/native";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { productById } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

export default function FavoritesScreen() {
  const insets = useTabScreenInsets();
  const { favorites } = useShop();
  const list = favorites.flatMap((id) => productById(id) ?? []);

  if (list.length === 0) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <EmptyState
          title="Ainda sem favoritos"
          description="Toque no coração de um produto para o guardar aqui."
          action={{ label: "Ir às compras", onPress: () => router.navigate("/") }}
        />
      </View>
    );
  }

  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}>
      <Text accessibilityRole="header" className="px-inset text-[28px] font-bold text-foreground">
        Favoritos
      </Text>
      <ProductGrid products={list} />
    </ScrollView>
  );
}
