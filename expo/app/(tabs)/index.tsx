import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";

import Animated from "react-native-reanimated";

import { Avatar } from "@/components/shop/Avatar";
import { DealCard } from "@/components/shop/DealCard";
import { HeaderLogo } from "@/components/shop/HeaderLogo";
import { LogoRefresh } from "@/components/shop/LogoRefresh";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { useAccount } from "@/lib/account";
import { featuredIds, findProducts, productById, products } from "@/lib/catalog";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { brand, space, useThemeColors } from "@/lib/theme";

export default function HomeScreen() {
  const c = useThemeColors();
  const account = useAccount();
  // A rise on the first visit, right after the account is created.
  const enter = useEntrance("home");
  const insets = useTabScreenInsets();
  const [query, setQuery] = useState("");
  const width = Math.min(useWindowDimensions().width, READABLE_WIDTH);
  const inner = width - space.inset * 2;
  const deal = Math.max(112, Math.floor((inner - space.stack * 3) / 4));
  const searching = query.trim() !== "";
  const list = searching ? findProducts(query) : products;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <LogoRefresh
        top={insets.top}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group, gap: space.item }]}
      >
        <View className="flex-row items-center justify-between px-inset">
          <HeaderLogo />
          <View className="flex-row gap-stack">
            <Pressable accessibilityRole="button" accessibilityLabel="Notificações" onPress={() => router.push("/notifications")} className="h-[44px] w-[44px] items-center justify-center">
              <SymbolView {...symbolProps("bell")} size={26} tintColor={c.foreground} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="O meu perfil" onPress={() => router.navigate("/profile")} className="h-[44px] w-[44px] items-center justify-center">
              <Avatar photo={account?.photo} size={44} />
            </Pressable>
          </View>
        </View>

        <Animated.View entering={enter(0)}>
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
        </View>
        </Animated.View>

        {searching ? null : (
          <>
            <Animated.View entering={enter(1)}>
            <View className="mx-inset">
              <Image source={require("../../assets/home/banner.jpg")} accessibilityLabel="Tudo o que precisas, num só lugar" style={{ width: inner, aspectRatio: 730 / 213, borderRadius: 16 }} />
            </View>
            </Animated.View>

            {featuredIds.length === 0 ? null : (
              <>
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
          </>
        )}

        <Animated.View entering={enter(2)}>
        <Text accessibilityRole="header" className="px-inset pt-stack text-[19px] font-bold text-foreground">
          {searching ? "Resultados" : "Todos os produtos"}
        </Text>
        {list.length === 0 ? (
          <Text className="px-inset text-[15px] text-muted-foreground">{searching ? `Não encontrámos “${query.trim()}”.` : "Ainda não há produtos na loja."}</Text>
        ) : null}
        </Animated.View>
        <ProductGrid products={list} />
      </LogoRefresh>
    </KeyboardAvoidingView>
  );
}
