import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Text, View } from "react-native";

import { EmptyState } from "@/components/native";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { ActionButton } from "@/components/shop/ActionButton";
import { PriceTag } from "@/components/shop/PriceTag";
import { QuantityControl } from "@/components/shop/QuantityControl";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { totals } from "@/lib/cart";
import { priceOf, type Product, productById } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { restoreCart, setQuantity, useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

type Line = { product: Product; quantity: number };

export default function CartScreen() {
  const { cart } = useShop();
  const insets = useTabScreenInsets();
  const toast = useToast();
  const lines: Line[] = Object.entries(cart).flatMap(([id, quantity]) => {
    const product = productById(id);
    return product ? [{ product, quantity }] : [];
  });
  const sum = totals(cart, priceOf);
  useToastClearance(lines.length > 0 ? 52 + space.item : 0);

  const change = (product: Product, quantity: number) => {
    const before = cart;
    setQuantity(product.id, quantity);
    if (quantity === 0) toast.show({ message: `${product.name} saiu do carrinho`, action: { label: "Anular", onPress: () => restoreCart(before) } });
  };

  if (lines.length === 0) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <EmptyState
          title="O carrinho está vazio"
          description="O que juntar na loja fica aqui à espera."
          action={{ label: "Ir às compras", onPress: () => router.navigate("/") }}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={lines}
        keyExtractor={(line) => line.product.id}
        contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingHorizontal: space.margin, paddingBottom: space.group }]}
        ListHeaderComponent={
          <Text accessibilityRole="header" className="pb-item font-display text-[34px] leading-[40px] text-foreground">
            Carrinho
          </Text>
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <View className="min-h-[64px] flex-row items-center gap-item py-stack">
            <View className="h-[56px] w-[56px] overflow-hidden rounded-control border-hairline border-foreground/10">
              <Image source={item.product.image} contentFit="cover" style={{ flex: 1 }} />
            </View>
            <View className="flex-1 gap-inline">
              <Text className="text-[17px] leading-[22px] text-foreground" numberOfLines={2}>
                {item.product.name}
              </Text>
              <Text className="text-[13px] leading-[18px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {item.product.unit}, {formatMoney(item.product.price * item.quantity)}
              </Text>
            </View>
            <QuantityControl tone="inline" name={item.product.name} quantity={item.quantity} onChange={(q) => change(item.product, q)} />
          </View>
        )}
        ListFooterComponent={
          <View className="gap-stack pt-group">
            <Row label="Compras" value={formatMoney(sum.subtotal)} />
            <Row label="Entrega" value={sum.delivery === 0 ? "Grátis" : formatMoney(sum.delivery)} />
            {sum.missingForFreeDelivery > 0 ? (
              <Text className="text-[13px] leading-[18px] text-muted-foreground">
                Com mais {formatMoney(sum.missingForFreeDelivery)} em compras, a entrega é grátis.
              </Text>
            ) : null}
            <View className="flex-row items-center justify-between pt-stack">
              <Text className="text-[22px] font-bold leading-[28px] text-foreground">Total</Text>
              <PriceTag value={sum.total} size="lg" />
            </View>
          </View>
        }
      />
      <View className="bg-background px-margin pt-item" style={[readable, { paddingBottom: insets.bottom + space.item }]}>
        <ActionButton label="Finalizar pedido" trailing={formatMoney(sum.total)} onPress={() => router.push("/checkout")} />
      </View>
    </View>
  );
}

function Separator() {
  // From the text edge to the trailing edge: the picture (56) and its gap (12) stay clear.
  return <View className="ml-[68px] h-hairline bg-border" />;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-[17px] leading-[22px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px] leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}
