import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { FlatList, Linking, Pressable, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { ActionButton } from "@/components/shop/ActionButton";
import { mapsUrl } from "@/components/shop/LocationSync";
import { PriceTag } from "@/components/shop/PriceTag";
import { formatPhone } from "@/lib/account";
import { productById } from "@/lib/catalog";
import { dayLabel } from "@/lib/dates";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { repeatOrder, restoreCart, useShop } from "@/lib/shop";
import { STORE } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function OrderScreen() {
  const { id, novo } = useLocalSearchParams<{ id: string; novo?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const c = useThemeColors();
  const order = useShop().orders.find((o) => o.id === id);

  if (!order) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState title="Não encontrámos este pedido" action={{ label: "Ver a loja", onPress: () => router.dismissTo("/") }} />
      </View>
    );
  }

  const isNew = novo === "1";
  const items = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const delivery = `Entrega ${dayLabel(order.deliverAt)}, ${order.hours}`;

  const repeat = () => {
    const before = repeatOrder(order);
    success();
    toast.show({ message: `${items} artigos no carrinho`, action: { label: "Anular", onPress: () => restoreCart(before) } });
    router.dismissTo("/cart");
  };

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={order.lines}
        keyExtractor={(line) => line.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: space.group }]}
        ListHeaderComponent={
          <View className="pb-inset">
            <View className="items-center gap-inline bg-primary px-margin py-group">
              <View className="mb-stack h-[60px] w-[60px] items-center justify-center rounded-full bg-background">
                <SymbolView {...symbolProps("checkmark.circle.fill")} size={40} tintColor={c.primary} />
              </View>
              <Text accessibilityRole="header" className="text-center text-[28px] font-bold text-primary-foreground">
                {isNew ? "Pedido feito!" : `Pedido n.º ${order.number}`}
              </Text>
              <Text className="text-center text-[15px] text-primary-foreground">
                {isNew ? `Pedido n.º ${order.number} · ${delivery}` : delivery}
              </Text>
            </View>
            <View className="gap-stack px-margin pt-inset">
              {order.address ? <Fact label="Morada" value={order.address} /> : null}
              {order.location ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => Linking.openURL(mapsUrl(order.location!.latitude, order.location!.longitude)).catch(() => {})}
                  className="min-h-[44px] justify-center"
                >
                  <Text className="text-[17px] font-semibold text-primary">Ver ponto de entrega no mapa</Text>
                </Pressable>
              ) : null}
              <Fact label="Pagamento" value={order.payment} />
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const product = productById(item.id);
          return (
            <View className="min-h-[52px] flex-row items-center gap-item px-margin py-inline">
              <View className="h-[44px] w-[44px] overflow-hidden rounded-[6px] border-hairline border-foreground/10">
                <Image source={product?.image} contentFit="cover" style={{ flex: 1 }} />
              </View>
              <Text className="flex-1 text-[17px] leading-[22px] text-foreground" numberOfLines={2}>
                {item.quantity} × {product?.name ?? "Produto"}
              </Text>
              <Text className="text-[17px] leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatMoney(item.price * item.quantity)}
              </Text>
            </View>
          );
        }}
        ListFooterComponent={
          <View className="gap-stack px-margin pt-inset">
            <Fact label="Entrega" value={order.delivery === 0 ? "Grátis" : formatMoney(order.delivery)} />
            <View className="flex-row items-center justify-between pt-stack">
              <Text className="text-[22px] font-bold leading-[28px] text-foreground">Total</Text>
              <PriceTag value={order.total} size="lg" />
            </View>
            <StoreCard />
          </View>
        }
      />
      <View className="bg-background px-margin pt-item" style={[readable, { paddingBottom: insets.bottom + space.item }]}>
        {isNew ? (
          <ActionButton label="Continuar a comprar" onPress={() => router.dismissTo("/")} />
        ) : (
          <ActionButton label="Repetir pedido" trailing={formatMoney(order.subtotal)} onPress={repeat} />
        )}
      </View>
    </View>
  );
}

function StoreCard() {
  const toast = useToast();
  const open = (url: string) => Linking.openURL(url).catch(() => toast.show({ message: "Não foi possível abrir" }));
  return (
    <View className="mt-inset gap-stack rounded-card border border-border p-inset">
      <Text accessibilityRole="header" className="text-[19px] font-bold text-foreground">
        Loja Goolmart
      </Text>
      <Fact label="Telefone" value={STORE.phone ? `+244 ${formatPhone(STORE.phone)}` : "Ainda não disponível"} />
      <Fact label="Localização" value={STORE.address || "Ainda não disponível"} />
      {STORE.phone ? <ActionButton label="Ligar para a loja" onPress={() => open(`tel:+244${STORE.phone}`)} /> : null}
      {STORE.mapsUrl ? <ActionButton label="Ver a loja no mapa" onPress={() => open(STORE.mapsUrl)} /> : null}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-inset">
      <Text className="text-[17px] leading-[22px] text-muted-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[17px] leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}
