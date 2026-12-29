import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";

import { Avatar } from "@/components/shop/Avatar";
import { DealCard } from "@/components/shop/DealCard";
import { HeaderLogo } from "@/components/shop/HeaderLogo";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { departments, featuredIds, findProducts, productById, products } from "@/lib/catalog";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { brand, space, useThemeColors } from "@/lib/theme";

export default function HomeScreen() {
  const c = useThemeColors();
  const toast = useToast();
  const account = useAccount();
  const insets = useTabScreenInsets();
  const [query, setQuery] = useState("");
  const width = Math.min(useWindowDimensions().width, READABLE_WIDTH);
  const inner = width - space.inset * 2;
  const deal = Math.max(112, Math.floor((inner - space.stack * 3) / 4));
  const searching = query.trim() !== "";
  const list = searching ? findProducts(query, "tudo") : products;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group, gap: space.item }]}
      >
        <View className="flex-row items-center justify-between px-inset">
          <HeaderLogo />
          <View className="flex-row gap-stack">
            <Pressable accessibilityRole="button" accessibilityLabel="Notificações" onPress={() => toast.show({ message: "Sem notificações novas" })} className="h-[44px] w-[44px] items-center justify-center">
              <SymbolView {...symbolProps("bell")} size={26} tintColor={c.foreground} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="O meu perfil" onPress={() => router.navigate("/profile")} className="h-[44px] w-[44px] items-center justify-center">
              <Avatar photo={account?.photo} size={44} />
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-stack px-inset">
          <View className="min-h-[48px] flex-1 flex-row items-center gap-stack rounded-full bg-input px-inset">
            <SymbolView {...symbolProps("magnifyingglass")} size={20} tintColor={c.foreground} />
            <TextInput
              accessibilityLabel="Pesquisar na Goolmart"
              className="min-h-[48px] flex-1 text-[16px] text-foreground"
              placeholder="Pesquisar na Goolmart..."
              placeholderTextColor={c.mutedForeground}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Ler código" onPress={() => toast.show({ message: "Leitor de códigos disponível em breve" })} className="h-[48px] w-[48px] items-center justify-center rounded-card bg-input">
            <SymbolView {...symbolProps("qrcode")} size={24} tintColor={c.foreground} />
          </Pressable>
        </View>

        {searching ? null : (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="Tudo o que precisas, num só lugar. Comprar agora" onPress={() => router.navigate("/categories")} className="mx-inset active:opacity-90">
              <Image source={require("../../assets/home/banner.jpg")} style={{ width: inner, aspectRatio: 730 / 213, borderRadius: 16 }} />
            </Pressable>

            <View className="flex-row justify-between px-inset">
              {departments.map((d) => (
                <Pressable
                  key={d.id}
                  accessibilityRole="button"
                  accessibilityLabel={d.name}
                  onPress={() => router.navigate({ pathname: "/categories", params: { dep: d.id } })}
                  className="items-center gap-inline active:opacity-70"
                  style={{ width: inner / 6 }}
                >
                  <Image source={d.image} style={{ width: inner / 6 - 4, height: inner / 6 - 4, borderRadius: 10 }} />
                  <Text className="text-[9px] font-semibold text-foreground" numberOfLines={1} adjustsFontSizeToFit>
                    {d.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="mx-inset" style={{ width: inner, aspectRatio: 743 / 213 }}>
              <Image source={require("../../assets/home/promos.jpg")} style={{ width: "100%", height: "100%" }} />
              <View className="absolute inset-0 flex-row">
                <Pressable accessibilityRole="button" accessibilityLabel="Ofertas da semana, até 50% de desconto" onPress={() => router.navigate("/offers")} className="flex-1" />
                <Pressable accessibilityRole="button" accessibilityLabel="Entrega rápida" onPress={() => toast.show({ message: "Entregamos no Huambo e em todo Angola" })} className="flex-1" />
              </View>
            </View>

            <View className="flex-row items-center justify-between px-inset">
              <Text accessibilityRole="header" className="text-[19px] font-bold text-foreground">
                Produtos em Destaque
              </Text>
              <Pressable accessibilityRole="button" onPress={() => router.navigate("/offers")} className="min-h-[44px] justify-center">
                <Text className="text-[15px] font-semibold" style={{ color: brand.blue }}>
                  Ver mais ›
                </Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.inset, gap: space.stack }}>
              {featuredIds.map((id) => {
                const product = productById(id);
                return product ? <DealCard key={id} product={product} width={deal} /> : null;
              })}
            </ScrollView>
          </>
        )}

        <Text accessibilityRole="header" className="px-inset pt-stack text-[19px] font-bold text-foreground">
          {searching ? "Resultados" : "Todos os produtos"}
        </Text>
        {list.length === 0 ? <Text className="px-inset text-[15px] text-muted-foreground">Não encontrámos “{query.trim()}”.</Text> : null}
        <ProductGrid products={list} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
