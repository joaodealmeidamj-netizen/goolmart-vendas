import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { photoUri } from "@/lib/photo";
import { symbolProps } from "@/lib/symbols";
import { brand } from "@/lib/theme";

/** The person's picture, or a silhouette until they choose one. */
export function Avatar({ photo, size }: { photo?: string; size: number }) {
  return (
    <View className="items-center justify-center overflow-hidden" style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: brand.cyan }}>
      {photo ? (
        <Image source={{ uri: photoUri(photo) }} contentFit="cover" style={{ width: size, height: size }} />
      ) : (
        <SymbolView {...symbolProps("person.fill")} size={size * 0.6} tintColor="#06283d" />
      )}
    </View>
  );
}
