import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/native";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { ActionButton } from "@/components/shop/ActionButton";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { PriceTag } from "@/components/shop/PriceTag";
import { QuantityControl } from "@/components/shop/QuantityControl";
import { productById } from "@/lib/catalog";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { setQuantity, useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { cart } = useShop();
  const product = productById(id);

  if (!product) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState title="Este produto já não está na loja" action={{ label: "Ver a loja", onPress: () => router.dismissTo("/") }} />
      </View>
    );
  }
  const quantity = cart[product.id] ?? 0;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={[readable, { paddingBottom: space.group }]}>
        <ZoomTarget style={{ width: "100%", aspectRatio: 1 }}>
          <Image source={product.image} contentFit="cover" style={{ flex: 1 }} accessibilityLabel={product.name} />
        </ZoomTarget>
        <View className="gap-stack px-margin pt-inset">
          <View className="flex-row items-center gap-item">
            <Text accessibilityRole="header" className="flex-1 font-display text-[34px] leading-[40px] text-foreground">
              {product.name}
            </Text>
            <FavoriteButton id={product.id} name={product.name} />
          </View>
          <Text className="text-[17px] leading-[22px] text-muted-foreground">{product.unit}</Text>
          <View className="flex-row items-center gap-item pt-stack">
            <PriceTag value={product.price} size="lg" />
            {product.was ? (
              <Text className="text-[17px] text-muted-foreground" style={{ textDecorationLine: "line-through", fontVariant: ["tabular-nums"] }}>
                {formatMoney(product.was)}
              </Text>
            ) : null}
          </View>
          <Text className="pt-item text-[17px] leading-[22px] text-foreground">{product.about}</Text>
        </View>
      </ScrollView>
      <View className="flex-row items-center gap-item bg-background px-margin pt-item" style={[readable, { paddingBottom: insets.bottom + space.item }]}>
        {quantity > 0 ? (
          <>
            <QuantityControl tone="inline" name={product.name} quantity={quantity} onChange={(q) => setQuantity(product.id, q)} />
            <ActionButton className="flex-1" label="Ver carrinho" trailing={formatMoney(product.price * quantity)} onPress={() => router.navigate("/cart")} />
          </>
        ) : (
          <ActionButton
            className="flex-1"
            label="Juntar ao carrinho"
            onPress={() => {
              success();
              setQuantity(product.id, 1);
            }}
          />
        )}
      </View>
    </View>
  );
}
