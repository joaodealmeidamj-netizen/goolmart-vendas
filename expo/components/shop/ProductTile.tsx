import { Image } from "expo-image";
import { Text, View } from "react-native";

import { ZoomLink } from "@/components/ui/ZoomLink";
import type { Product } from "@/lib/catalog";
import { formatMoney } from "@/lib/money";
import { setQuantity } from "@/lib/shop";

import { FavoriteButton } from "./FavoriteButton";
import { PriceTag } from "./PriceTag";
import { QuantityControl } from "./QuantityControl";

/** A product on the shelf: its picture, its name, how it is sold and its label. The picture opens the product. */
export function ProductTile({ product, quantity, width }: { product: Product; quantity: number; width: number }) {
  return (
    <View style={{ width }}>
      <ZoomLink href={`/product/${product.id}`} accessibilityLabel={`${product.name}, ${product.unit}, ${formatMoney(product.price)}`}>
        <View className="overflow-hidden rounded-card border-hairline border-foreground/10" style={{ width, height: width }}>
          <Image source={product.image} contentFit="cover" transition={200} style={{ flex: 1 }} />
        </View>
        <View className="gap-inline pt-stack">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground" numberOfLines={2}>
            {product.name}
          </Text>
          <Text className="text-[13px] leading-[18px] text-muted-foreground">{product.unit}</Text>
          <View className="flex-row items-center gap-stack pt-inline">
            <PriceTag value={product.price} />
            {product.was ? (
              <Text className="text-[13px] text-muted-foreground" style={{ textDecorationLine: "line-through", fontVariant: ["tabular-nums"] }}>
                {formatMoney(product.was)}
              </Text>
            ) : null}
          </View>
        </View>
      </ZoomLink>
      <View style={{ position: "absolute", right: 8, top: 8 }}>
        <FavoriteButton id={product.id} name={product.name} />
      </View>
      {/* On the picture's corner, outside the link, so adding never opens the product. */}
      <View style={{ position: "absolute", right: 8, top: width - 52 }}>
        <QuantityControl name={product.name} quantity={quantity} onChange={(q) => setQuantity(product.id, q)} />
      </View>
    </View>
  );
}
