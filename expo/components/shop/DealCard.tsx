import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import type { Product } from "@/lib/catalog";
import { success } from "@/lib/haptics";
import { formatMoney } from "@/lib/money";
import { setQuantity, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { brand, useThemeColors } from "@/lib/theme";

/** A compact product card with its discount and a button that adds one to the basket. */
export function DealCard({ product, width }: { product: Product; width: number }) {
  const c = useThemeColors();
  const toast = useToast();
  const { cart } = useShop();
  const off = product.was ? Math.round((1 - product.price / product.was) * 100) : 0;
  const add = () => {
    success();
    setQuantity(product.id, (cart[product.id] ?? 0) + 1);
    toast.show({ message: `${product.name} no carrinho` });
  };
  return (
    <View className="rounded-card border border-border bg-background p-stack" style={{ width }}>
      <Pressable accessibilityRole="button" accessibilityLabel={product.name} onPress={() => router.push(`/product/${product.id}`)}>
        <Image source={product.image} contentFit="contain" style={{ width: "100%", aspectRatio: 1 }} />
        <Text className="pt-inline text-[13px] leading-[18px] text-foreground" numberOfLines={1}>
          {product.name}
        </Text>
      </Pressable>
      {off ? (
        <View className="absolute right-inline top-inline rounded-full px-stack py-[2px]" style={{ backgroundColor: brand.yellow }}>
          <Text className="text-[11px] font-bold text-black">-{off}%</Text>
        </View>
      ) : null}
      <Text className="text-[15px] font-bold text-foreground">{formatMoney(product.price)}</Text>
      <View className="flex-row items-center justify-between">
        <Text className="text-[11px] text-muted-foreground" style={{ textDecorationLine: "line-through" }}>
          {product.was ? formatMoney(product.was) : " "}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Juntar ${product.name} ao carrinho`}
          onPress={add}
          hitSlop={8}
          className="h-[32px] w-[32px] items-center justify-center rounded-full border border-border active:opacity-60"
        >
          <SymbolView {...symbolProps("cart")} size={18} tintColor={c.foreground} />
        </Pressable>
      </View>
    </View>
  );
}
