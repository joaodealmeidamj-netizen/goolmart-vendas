import { Text, View } from "react-native";

import { cn } from "@/lib/utils";
import { CURRENCY, formatAmount, formatMoney } from "@/lib/money";

/** Goolmart's signature: every price is a shelf label, yellow with condensed ink numerals. */
export function PriceTag({ value, size = "sm", className }: { value: number; size?: "sm" | "lg"; className?: string }) {
  const large = size === "lg";
  return (
    <View
      accessible
      accessibilityLabel={formatMoney(value)}
      className={cn("flex-row items-baseline self-start bg-tag", large ? "rounded-[8px] px-item py-inline" : "rounded-[6px] px-stack py-[2px]", className)}
    >
      <Text
        className={cn("font-display text-tag-foreground", large ? "text-[34px] leading-[40px]" : "text-[22px] leading-[26px]")}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {formatAmount(value)}
      </Text>
      <Text className={cn("font-display text-tag-foreground", large ? "text-[17px] leading-[22px]" : "text-[13px] leading-[18px]")}> {CURRENCY}</Text>
    </View>
  );
}
