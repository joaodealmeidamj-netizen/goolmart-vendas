import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

import { tick } from "@/lib/haptics";
import { toggleFavorite, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { lift, useThemeColors } from "@/lib/theme";

/** The heart that keeps a product in Favoritos. */
export function FavoriteButton({ id, name }: { id: string; name: string }) {
  const c = useThemeColors();
  const saved = useShop().favorites.includes(id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Tirar ${name} dos favoritos` : `Guardar ${name} nos favoritos`}
      accessibilityState={{ selected: saved }}
      onPress={() => {
        tick();
        toggleFavorite(id);
      }}
      className="h-[44px] w-[44px] items-center justify-center rounded-full bg-background active:opacity-60"
      style={lift}
    >
      <SymbolView {...symbolProps(saved ? "heart.fill" : "heart")} size={22} tintColor={saved ? c.destructive : c.foreground} />
    </Pressable>
  );
}
