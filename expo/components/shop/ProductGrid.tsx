import { useWindowDimensions, View } from "react-native";

import { ProductTile } from "@/components/shop/ProductTile";
import type { Product } from "@/lib/catalog";
import { READABLE_WIDTH } from "@/lib/layout";
import { useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

/** Products two to a row. */
export function ProductGrid({ products }: { products: Product[] }) {
  const { cart } = useShop();
  const width = Math.min(useWindowDimensions().width, READABLE_WIDTH);
  const tile = Math.floor((width - space.inset * 2 - space.item) / 2);
  return (
    <View className="flex-row flex-wrap px-inset" style={{ columnGap: space.item, rowGap: space.margin }}>
      {products.map((p) => (
        <ProductTile key={p.id} product={p} quantity={cart[p.id] ?? 0} width={tile} />
      ))}
    </View>
  );
}
