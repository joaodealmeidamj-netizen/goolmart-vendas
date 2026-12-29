import type { ColorScheme } from "./theme";

// The app's places, defined once: the phone tab bar and Quick view's both map over this list.
export const tabs = [
  { name: "index", title: "Início", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "categories", title: "Categorias", sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" }, md: "grid_view", web: "grid_view" },
  { name: "cart", title: "Carrinho", sf: { default: "cart", selected: "cart.fill" }, md: "shopping_cart", web: "shopping_cart" },
  { name: "profile", title: "Perfil", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

// The selected tab is the logo's blue on a pale cyan pill.
export const tabColors: Record<ColorScheme, { accent: string; accentTint: string }> = {
  light: { accent: "#007fa3", accentTint: "#d5f6fb" },
  dark: { accent: "#00d2eb", accentTint: "#0d3a42" },
};
