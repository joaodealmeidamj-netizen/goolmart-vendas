import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/native";
import { productById } from "@/lib/catalog";
import { dayLabel } from "@/lib/dates";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { clearSampleOrders, type Order, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function DeliveriesScreen() {
  const { orders } = useShop();
  const insets = useSafeAreaInsets();
  const hasSamples = orders.some((o) => o.sample);

  if (orders.length === 0) {
    return (
      <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
        <EmptyState
          title="Ainda sem entregas"
          description="Os pedidos que fizer ficam aqui, prontos a repetir."
          action={{ label: "Ir às compras", onPress: () => router.navigate("/") }}
        />
      </View>
    );
  }

  return (
    <FlatList
      className="bg-background"
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.group }]}
      ListHeaderComponent={
        <View className="pb-stack">
          {hasSamples ? (
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-[15px] leading-[20px] text-muted-foreground">Estes são pedidos de exemplo.</Text>
              <Pressable accessibilityRole="button" onPress={clearSampleOrders} className="min-h-[44px] justify-center pl-inset active:opacity-60">
                <Text className="text-[15px] font-semibold text-foreground" style={{ textDecorationLine: "underline" }}>
                  Limpar exemplos
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      }
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => <OrderRow order={item} />}
    />
  );
}

/** What the app knows from the chosen window. It does not track the van. */
function status(order: Order) {
  if (order.sample) return "Entregue (exemplo)";
  const end = /–(\d+)h/.exec(order.hours)?.[1];
  const closes = new Date(order.deliverAt).setHours(Number(end ?? 23), 0, 0, 0);
  return Date.now() < closes ? `Agendada: ${dayLabel(order.deliverAt)}, ${order.hours}` : "O horário de entrega já passou";
}

function Separator() {
  return <View className="h-hairline bg-border" />;
}

function OrderRow({ order }: { order: Order }) {
  const c = useThemeColors();
  const day = dayLabel(order.createdAt);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Pedido ${order.number}, ${day}, ${formatMoney(order.total)}`}
      onPress={() => router.push(`/order/${order.id}`)}
      className="flex-row items-center gap-item py-item active:opacity-60"
    >
      <View className="flex-1 gap-stack">
        <Text className="text-[13px] font-bold text-primary">{status(order)}</Text>
        <View className="flex-row items-baseline justify-between gap-item">
          <Text className="flex-1 text-[17px] font-semibold leading-[22px] text-foreground">{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
          <Text className="text-[17px] leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {formatMoney(order.total)}
          </Text>
        </View>
        <View className="flex-row gap-stack">
          {order.lines.slice(0, 6).map((line) => (
            <View key={line.id} className="h-[40px] w-[40px] overflow-hidden rounded-[6px] border-hairline border-foreground/10">
              <Image source={productById(line.id)?.image} contentFit="cover" style={{ flex: 1 }} />
            </View>
          ))}
        </View>
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
    </Pressable>
  );
}
