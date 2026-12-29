import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";

import { HeaderLogo } from "@/components/shop/HeaderLogo";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ProductTile } from "@/components/shop/ProductTile";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { categories, type CategoryId, findProducts, productById } from "@/lib/catalog";
import { dayLabel } from "@/lib/dates";
import { success, tick } from "@/lib/haptics";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { CURRENCY, formatAmount } from "@/lib/money";
import { type Order, repeatOrder, restoreCart, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Filter = CategoryId | "tudo";
const filters: { id: Filter; name: string }[] = [{ id: "tudo", name: "Tudo" }, ...categories];

export default function ShopScreen() {
  const c = useThemeColors();
  const { cart, orders } = useShop();
  const insets = useTabScreenInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("tudo");
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth, READABLE_WIDTH);
  const columns = width >= 560 ? 3 : 2;
  const tile = Math.floor((width - space.margin * 2 - space.item * (columns - 1)) / columns);

  const found = findProducts(query, filter);
  const lastOrder = orders[0];
  const browsing = query.trim() === "" && filter === "tudo";

  const header = (
    <View className="gap-inset pb-inset">
      <HeaderLogo />
      <Text accessibilityRole="header" className="px-margin font-display text-[34px] leading-[40px] text-foreground">
        O que falta em casa?
      </Text>
      <View className="mx-margin min-h-[44px] flex-row items-center gap-stack rounded-control bg-input px-item">
        <SymbolView {...symbolProps("magnifyingglass")} size={18} tintColor={c.mutedForeground} />
        <TextInput
          accessibilityLabel="Procurar produtos"
          className="min-h-[44px] flex-1 text-[17px] text-foreground"
          placeholder="Procurar arroz, leite, pão"
          placeholderTextColor={c.mutedForeground}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>
      {browsing && lastOrder ? <RepeatBand order={lastOrder} /> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
        {filters.map((f) => {
          const selected = f.id === filter;
          return (
            <Pressable
              key={f.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                tick();
                setFilter(f.id);
              }}
              className={cn("min-h-[44px] justify-center rounded-control px-inset active:opacity-70", selected ? "bg-primary" : "bg-secondary")}
            >
              <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>{f.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        key={columns}
        className="bg-background"
        data={found}
        numColumns={columns}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group }]}
        columnWrapperStyle={{ paddingHorizontal: space.margin, gap: space.item }}
        ItemSeparatorComponent={Gap}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View className="items-center gap-item px-margin pt-group">
            <Text className="text-center text-[17px] leading-[22px] text-foreground">Não encontrámos “{query.trim()}” nesta secção.</Text>
            <Button
              onPress={() => {
                setQuery("");
                setFilter("tudo");
              }}
            >
              Ver todos os produtos
            </Button>
          </View>
        }
        renderItem={({ item }) => <ProductTile product={item} quantity={cart[item.id] ?? 0} width={tile} />}
      />
    </KeyboardAvoidingView>
  );
}

function Gap() {
  return <View className="h-margin" />;
}

/** The last order, waiting to go back in the basket in one tap: a shelf label the width of the screen. */
function RepeatBand({ order }: { order: Order }) {
  const toast = useToast();
  const lines = order.lines.filter((line) => productById(line.id));
  const items = lines.reduce((sum, line) => sum + line.quantity, 0);
  const repeat = () => {
    const before = repeatOrder(order);
    success();
    toast.show({ message: `${items} artigos no carrinho`, action: { label: "Anular", onPress: () => restoreCart(before) } });
  };
  return (
    <View className="gap-item bg-tag px-margin py-inset">
      <Text className="text-[13px] font-semibold leading-[18px] text-tag-foreground/70">
        {order.sample ? "Um pedido de exemplo" : `O seu pedido de ${dayLabel(order.createdAt)}`}
      </Text>
      <View className="flex-row gap-stack">
        {lines.slice(0, 6).map((line) => (
          <View key={line.id} className="h-[44px] w-[44px] overflow-hidden rounded-[6px] border-hairline border-tag-foreground/10">
            <Image source={productById(line.id)?.image} contentFit="cover" style={{ flex: 1 }} accessibilityLabel={productById(line.id)?.name} />
          </View>
        ))}
      </View>
      <View className="flex-row items-end justify-between gap-item">
        <View className="flex-1">
          <View className="flex-row items-baseline">
            <Text className="font-display text-[34px] leading-[40px] text-tag-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {formatAmount(order.subtotal)}
            </Text>
            <Text className="font-display text-[17px] leading-[22px] text-tag-foreground"> {CURRENCY}</Text>
          </View>
          <Text className="text-[13px] leading-[18px] text-tag-foreground/70">{items} artigos</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={repeat}
          className="min-h-[44px] items-center justify-center rounded-control bg-tag-foreground px-inset active:opacity-80"
        >
          <Text className="text-[15px] font-semibold text-tag">Repetir pedido</Text>
        </Pressable>
      </View>
    </View>
  );
}
