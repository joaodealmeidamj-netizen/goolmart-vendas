import { Pressable, Text } from "react-native";

import { cn } from "@/lib/utils";

type Props = { label: string; onPress: () => void; /** A figure at the trailing end, such as the total. */ trailing?: string; className?: string };

/** The screen's one main action, in the action color. */
export function ActionButton({ label, onPress, trailing, className }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={trailing ? `${label}, ${trailing}` : label}
      onPress={onPress}
      className={cn("min-h-[52px] flex-row items-center gap-item rounded-control bg-primary px-margin active:opacity-80", trailing ? "justify-between" : "justify-center", className)}
    >
      <Text className="text-[17px] font-semibold text-primary-foreground">{label}</Text>
      {trailing ? (
        <Text className="text-[17px] font-semibold text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {trailing}
        </Text>
      ) : null}
    </Pressable>
  );
}
