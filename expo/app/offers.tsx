import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductGrid } from "@/components/shop/ProductGrid";
import { products } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function OffersScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}>
      <ProductGrid products={products.filter((p) => p.was)} />
    </ScrollView>
  );
}
