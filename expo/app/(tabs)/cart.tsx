import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { EmptyState } from "@/components/native";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { ActionButton } from "@/components/shop/ActionButton";
import { DealCard } from "@/components/shop/DealCard";
import { PriceTag } from "@/components/shop/PriceTag";
import { QuantityControl } from "@/components/shop/QuantityControl";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { useAccount } from "@/lib/account";
import { addressLines } from "@/lib/address";
import { countItems, FREE_DELIVERY_FROM, totals } from "@/lib/cart";
import { priceOf, type Product, productById, products } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { restoreCart, setQuantity, useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

type Line = { product: Product; quantity: number };

export default function CartScreen() {
  const { cart } = useShop();
  const insets = useTabScreenInsets();
  const toast = useToast();
  const place = useAccount()?.location;
  const lines: Line[] = Object.entries(cart).flatMap(([id, quantity]) => {
    const product = productById(id);
    return product ? [{ product, quantity }] : [];
  });
  const sum = totals(cart, priceOf);
  const items = countItems(cart);
  const suggestions = products.filter((p) => !cart[p.id]).slice(0, 6);
  useToastClearance(lines.length > 0 ? 52 + space.item : 0);

  const change = (product: Product, quantity: number) => {
    const before = cart;
    setQuantity(product.id, quantity);
    if (quantity === 0) toast.show({ message: `${product.name} saiu do carrinho`, action: { label: "Anular", onPress: () => restoreCart(before) } });
  };

  const empty = () => {
    const before = cart;
    restoreCart({});
    toast.show({ message: "Carrinho esvaziado", action: { label: "Anular", onPress: () => restoreCart(before) } });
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
          <View className="gap-item pb-item">
            <View className="flex-row items-end justify-between">
              <View>
                <Text accessibilityRole="header" className="font-display text-[34px] leading-[40px] text-foreground">
                  Carrinho
                </Text>
                <Text className="text-[13px] leading-[18px] text-muted-foreground">
                  {items === 1 ? "1 artigo" : `${items} artigos`}
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={empty} className="min-h-[44px] justify-center pl-inset active:opacity-60">
                <Text className="text-[15px] font-semibold text-destructive">Esvaziar</Text>
              </Pressable>
            </View>
            <View className="gap-stack rounded-card bg-card p-inset">
              <Text className="text-[15px] leading-[20px] text-foreground">
                {sum.missingForFreeDelivery > 0 ? `Faltam ${formatMoney(sum.missingForFreeDelivery)} para a entrega grátis` : "A entrega é grátis"}
              </Text>
              <View className="h-[8px] overflow-hidden rounded-full bg-border">
                <View className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (sum.subtotal / FREE_DELIVERY_FROM) * 100)}%` }} />
              </View>
            </View>
          </View>
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <View className="flex-row items-center gap-item rounded-card bg-card p-item">
            <View className="h-[72px] w-[72px] overflow-hidden rounded-control border-hairline border-foreground/10">
              <Image source={item.product.image} contentFit="cover" style={{ flex: 1 }} />
            </View>
            <View className="flex-1 gap-inline">
              <Text className="text-[17px] leading-[22px] text-foreground" numberOfLines={2}>
                {item.product.name}
              </Text>
              <Text className="text-[13px] leading-[18px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {item.product.unit} · {formatMoney(item.product.price)} cada
              </Text>
              <Text className="text-[17px] font-semibold leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatMoney(item.product.price * item.quantity)}
              </Text>
            </View>
            <QuantityControl tone="inline" name={item.product.name} quantity={item.quantity} onChange={(q) => change(item.product, q)} />
          </View>
        )}
        ListFooterComponent={
          <View className="gap-stack pt-group">
            {suggestions.length ? (
              <View className="gap-stack pb-item">
                <Text accessibilityRole="header" className="text-[19px] font-bold text-foreground">
                  Leve também
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.stack }}>
                  {suggestions.map((p) => (
                    <DealCard key={p.id} product={p} width={128} />
                  ))}
                </ScrollView>
              </View>
            ) : null}
            <Pressable accessibilityRole="button" onPress={() => router.push("/location")} className="rounded-card bg-card p-inset active:opacity-70">
              <Text className="text-[13px] leading-[18px] text-muted-foreground">Entregar em</Text>
              <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{place ? (addressLines(place)?.title ?? "Na minha localização") : "Ativar a localização"}</Text>
            </Pressable>
            <Row label="Compras" value={formatMoney(sum.subtotal)} />
            <Row label="Entrega" value={sum.delivery === 0 ? "Grátis" : formatMoney(sum.delivery)} />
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
  return <View className="h-stack" />;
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
