import { ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductGrid } from "@/components/shop/ProductGrid";
import { products } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function OffersScreen() {
  const insets = useSafeAreaInsets();
  const offers = products.filter((p) => p.was);
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}>
      {offers.length ? <ProductGrid products={offers} /> : <Text className="px-inset text-[15px] text-muted-foreground">Ainda não há ofertas.</Text>}
    </ScrollView>
  );
}
