import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ProductGrid } from "@/components/shop/ProductGrid";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { departments, products } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { brand, space } from "@/lib/theme";

export default function CategoriesScreen() {
  const insets = useTabScreenInsets();
  const { dep } = useLocalSearchParams<{ dep?: string }>();
  const current = departments.find((d) => d.id === dep) ?? departments[0];
  const list = products.filter((p) => current.categories.includes(p.category));

  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}>
      <Text accessibilityRole="header" className="px-inset text-[28px] font-bold text-foreground">
        Categorias
      </Text>
      <View className="flex-row flex-wrap px-inset" style={{ rowGap: space.item }}>
        {departments.map((d) => (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            accessibilityState={{ selected: d.id === current.id }}
            onPress={() => router.setParams({ dep: d.id })}
            className="w-1/3 items-center gap-inline active:opacity-70"
          >
            <View className="rounded-card border-2 p-[2px]" style={{ borderColor: d.id === current.id ? brand.green : "transparent" }}>
              <Image source={d.image} style={{ width: 88, height: 86, borderRadius: 12 }} />
            </View>
            <Text className="text-[13px] font-semibold text-foreground">{d.name}</Text>
          </Pressable>
        ))}
      </View>
      {list.length ? <ProductGrid products={list} /> : <Text className="px-inset text-[15px] text-muted-foreground">Ainda não há produtos nesta categoria.</Text>}
    </ScrollView>
  );
}
