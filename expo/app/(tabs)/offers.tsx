import { ScrollView, Text } from "react-native";

import { ProductGrid } from "@/components/shop/ProductGrid";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { products } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function OffersScreen() {
  const insets = useTabScreenInsets();
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}>
      <Text accessibilityRole="header" className="px-inset text-[28px] font-bold text-foreground">
        Promoções
      </Text>
      <ProductGrid products={products.filter((p) => p.was)} />
    </ScrollView>
  );
}
