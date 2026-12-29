import * as Location from "expo-location";
import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";

import { ActionButton } from "@/components/shop/ActionButton";
import { useToast } from "@/components/ui/Toast";
import { saveLocation, useAccount } from "@/lib/account";
import { dayLabel } from "@/lib/dates";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const mapsUrl = (latitude: number, longitude: number) => `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

export default function LocationScreen() {
  const toast = useToast();
  const place = useAccount()?.location;
  const [busy, setBusy] = useState(false);

  const locate = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        toast.show({ message: "Autorize a localização nas definições do telemóvel" });
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      saveLocation({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy ?? undefined, at: Date.now() });
      success();
    } catch {
      toast.show({ message: "Não foi possível obter a localização. Ligue o GPS e tente de novo" });
    } finally {
      setBusy(false);
    }
  };

  const open = () => {
    if (place) Linking.openURL(mapsUrl(place.latitude, place.longitude)).catch(() => toast.show({ message: "Não foi possível abrir o mapa" }));
  };

  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { padding: space.margin, gap: space.inset }]}>
      {place ? (
        <View className="gap-inline rounded-card border border-border p-inset">
          <Text className="text-[17px] font-bold text-foreground">Localização guardada {dayLabel(place.at)}</Text>
          <Text selectable className="text-[15px] text-muted-foreground">
            {place.latitude.toFixed(5)}, {place.longitude.toFixed(5)}
          </Text>
          {place.accuracy ? <Text className="text-[13px] text-muted-foreground">Precisão de cerca de {Math.round(place.accuracy)} m</Text> : null}
        </View>
      ) : (
        <Text className="text-[15px] leading-[22px] text-muted-foreground">
          Autorize a localização para a app saber onde entregar as encomendas. Fica guardada neste telemóvel.
        </Text>
      )}
      <ActionButton label={busy ? "A localizar…" : place ? "Atualizar localização" : "Usar a minha localização"} onPress={locate} />
      {place ? (
        <>
          <ActionButton label="Ver no Google Maps" onPress={open} />
        </>
      ) : null}
    </ScrollView>
  );
}
