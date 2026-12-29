import { Redirect, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";
import { ActionButton } from "@/components/shop/ActionButton";
import { locateNow, mapsUrl } from "@/components/shop/LocationSync";
import { PriceTag } from "@/components/shop/PriceTag";
import { useAccount } from "@/lib/account";
import { addressLines } from "@/lib/address";
import { countItems, totals } from "@/lib/cart";
import { priceOf } from "@/lib/catalog";
import { dayLabel, deliverySlots } from "@/lib/dates";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { placeOrder, setAddress, useShop } from "@/lib/shop";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

const payments = ["Dinheiro na entrega", "Multicaixa na entrega"];

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { cart, address } = useShop();
  const [slots] = useState(() => deliverySlots());
  const [slotId, setSlotId] = useState(slots[0].id);
  const [payment, setPayment] = useState(payments[0]);
  const [missingAddress, setMissingAddress] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationFailed, setLocationFailed] = useState(false);
  const place = useAccount()?.location;
  const placed = useRef(false);
  const sum = totals(cart, priceOf);

  if (countItems(cart) === 0 && !placed.current) return <Redirect href="/cart" />;

  const confirm = () => {
    if (!place && address.trim() === "") {
      setMissingAddress(true);
      return;
    }
    const slot = slots.find((s) => s.id === slotId) ?? slots[0];
    placed.current = true;
    const order = placeOrder({ deliverAt: slot.at, hours: slot.hours, payment, location: place });
    success();
    router.replace(`/order/${order.id}?novo=1`);
  };

  const locate = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const ok = await locateNow();
      setLocationFailed(!ok);
      if (ok) setMissingAddress(false);
    } catch {
      setLocationFailed(true);
    } finally {
      setLocating(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.group }]}
      >
        <Heading>Onde entregar</Heading>
        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">
            {place ? (addressLines(place)?.title ?? "Na minha localização") : "Localização ainda não obtida"}
          </Text>
          {place ? (
            <Text className="text-[13px] leading-[18px] text-muted-foreground">
              {addressLines(place)?.detail ? `${addressLines(place)?.detail}\n` : ""}
              Guardada {dayLabel(place.at)}
              {place.accuracy ? `, precisão de cerca de ${Math.round(place.accuracy)} m` : ""}
            </Text>
          ) : null}
          <ActionButton label={locating ? "A localizar…" : place ? "Atualizar localização" : "Usar a minha localização"} onPress={locate} />
          {place ? <ActionButton label="Ver no mapa" onPress={() => Linking.openURL(mapsUrl(place.latitude, place.longitude)).catch(() => {})} /> : null}
        </View>
        {locationFailed ? (
          <Text className="pt-stack text-[15px] leading-[20px] text-destructive">
            Não foi possível obter a localização. Ligue o GPS, autorize a app ou escreva a morada.
          </Text>
        ) : null}
        <Input
          accessibilityLabel={place ? "Referência, opcional" : "Morada de entrega"}
          value={address}
          onChangeText={(text) => {
            setAddress(text);
            if (text.trim() !== "") setMissingAddress(false);
          }}
          placeholder={place ? "Referência (opcional)" : "Rua, bairro e uma referência"}
          multiline
          className="mt-item min-h-[72px] text-[17px]"
        />
        {missingAddress ? (
          <Text className="pt-stack text-[15px] leading-[20px] text-destructive">Use a sua localização ou escreva a morada.</Text>
        ) : null}

        <Heading className="pt-group">Quando entregar</Heading>
        <Group>
          {slots.map((slot, i) => (
            <Option key={slot.id} first={i === 0} label={`${slot.day}, ${slot.hours}`} selected={slot.id === slotId} onPress={() => setSlotId(slot.id)} />
          ))}
        </Group>

        <Heading className="pt-group">Como pagar</Heading>
        <Group>
          {payments.map((p, i) => (
            <Option key={p} first={i === 0} label={p} selected={p === payment} onPress={() => setPayment(p)} />
          ))}
        </Group>

        <View className="gap-stack pt-group">
          <Line label="Compras" value={formatMoney(sum.subtotal)} />
          <Line label="Entrega" value={sum.delivery === 0 ? "Grátis" : formatMoney(sum.delivery)} />
          <View className="flex-row items-center justify-between pt-stack">
            <Text className="text-[22px] font-bold leading-[28px] text-foreground">Total</Text>
            <PriceTag value={sum.total} size="lg" />
          </View>
        </View>
      </ScrollView>
      <View className="bg-background px-margin pt-item" style={[readable, { paddingBottom: insets.bottom + space.item }]}>
        <ActionButton label="Confirmar pedido" onPress={confirm} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Heading({ children, className }: { children: string; className?: string }) {
  return (
    <View className={className}>
      <Text accessibilityRole="header" className="pb-item text-[22px] font-bold leading-[28px] text-foreground">
        {children}
      </Text>
    </View>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <View className="overflow-hidden rounded-card bg-card">{children}</View>;
}

function Option({ label, selected, first, onPress }: { label: string; selected: boolean; first: boolean; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <>
      {first ? null : <View className="ml-inset h-hairline bg-border" />}
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        onPress={() => {
          tick();
          onPress();
        }}
        className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
      >
        <Text className="flex-1 text-[17px] leading-[22px] text-foreground">{label}</Text>
        <SymbolView
          {...symbolProps(selected ? "checkmark.circle.fill" : "circle")}
          size={24}
          tintColor={selected ? c.foreground : c.mutedForeground}
        />
      </Pressable>
    </>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-[17px] leading-[22px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px] leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}
