import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/native";
import { dayLabel } from "@/lib/dates";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { useShop } from "@/lib/shop";
import { space } from "@/lib/theme";

/** One notice per order the person really placed. Nothing is made up. */
export default function NotificationsScreen() {
  const { orders } = useShop();
  const insets = useSafeAreaInsets();

  if (orders.length === 0) {
    return (
      <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom }}>
        <EmptyState title="Sem notificações" description="Os avisos sobre os seus pedidos aparecem aqui." />
      </View>
    );
  }

  return (
    <FlatList
      className="bg-background"
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.group }]}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/order/${item.id}`)} className="gap-inline py-item active:opacity-60">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">Pedido n.º {item.number} feito</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            {formatMoney(item.total)}, entrega {dayLabel(item.deliverAt)}, {item.hours}
          </Text>
          <Text className="text-[13px] leading-[18px] text-muted-foreground">{dayLabel(item.createdAt)}</Text>
        </Pressable>
      )}
    />
  );
}

function Separator() {
  return <View className="h-hairline bg-border" />;
}
