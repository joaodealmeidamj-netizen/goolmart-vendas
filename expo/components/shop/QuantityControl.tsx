import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { lift, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Props = {
  /** The product, for VoiceOver: "Banana". */
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  /** `floating` sits on a product picture in the action color; `inline` is a quiet fill inside a row. */
  tone?: "floating" | "inline";
};

/** One "+" while the product is not in the basket, then "− 2 +". Every button is 44 pt. */
export function QuantityControl({ name, quantity, onChange, tone = "floating" }: Props) {
  const c = useThemeColors();
  const floating = tone === "floating";
  const ink = floating ? c.primaryForeground : c.foreground;
  const set = (next: number) => {
    tick();
    onChange(next);
  };
  const button = (symbol: "plus" | "minus" | "trash", label: string, next: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => set(next)}
      className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
    >
      <SymbolView {...symbolProps(symbol)} size={symbol === "trash" ? 18 : 20} tintColor={ink} />
    </Pressable>
  );
  return (
    <View
      className={cn("flex-row items-center rounded-control", floating ? "bg-primary" : "bg-secondary")}
      style={floating ? lift : undefined}
    >
      {quantity > 0 ? (
        <>
          {button(quantity === 1 ? "trash" : "minus", quantity === 1 ? `Tirar ${name} do carrinho` : `Menos um: ${name}`, quantity - 1)}
          <Text
            accessibilityLabel={`${quantity} no carrinho`}
            className={cn("min-w-[24px] text-center text-[17px] font-semibold", floating ? "text-primary-foreground" : "text-foreground")}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {quantity}
          </Text>
        </>
      ) : null}
      {button("plus", quantity > 0 ? `Mais um: ${name}` : `Juntar ${name} ao carrinho`, quantity + 1)}
    </View>
  );
}
