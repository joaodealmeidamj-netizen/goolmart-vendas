import type { ColorScheme } from "./theme";

// The app's places, defined once: the phone tab bar and Quick view's both map over this list.
export const tabs = [
  { name: "index", title: "Comprar", sf: { default: "basket", selected: "basket.fill" }, md: "shopping_basket", web: "shopping_basket" },
  { name: "cart", title: "Carrinho", sf: { default: "cart", selected: "cart.fill" }, md: "shopping_cart", web: "shopping_cart" },
  { name: "orders", title: "Pedidos", sf: { default: "shippingbox", selected: "shippingbox.fill" }, md: "inventory_2", web: "inventory_2" },
] as const;

// The selected tab is ink on a shelf-label pill in light, the label yellow on a deep pill in dark.
export const tabColors: Record<ColorScheme, { accent: string; accentTint: string }> = {
  light: { accent: "#17150e", accentTint: "#ffd21f" },
  dark: { accent: "#ffd21f", accentTint: "#3d3718" },
};
