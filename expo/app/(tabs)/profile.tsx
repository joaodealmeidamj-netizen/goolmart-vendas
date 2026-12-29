import { type Href, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";

import { Avatar } from "@/components/shop/Avatar";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { useToast } from "@/components/ui/Toast";
import { formatPhone, signOut, useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { canLock, setLockEnabled, unlock, useLockEnabled } from "@/lib/lock";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const insets = useTabScreenInsets();
  const c = useThemeColors();
  const toast = useToast();
  const account = useAccount();
  const locked = useLockEnabled() === true;
  const [leaving, setLeaving] = useState(false);

  // Turning the lock on or off both ask for the phone's code.
  const toggleLock = async (next: boolean) => {
    if (!(await canLock())) {
      toast.show({ message: "Primeiro defina um código de bloqueio no telemóvel" });
      return;
    }
    if (await unlock(next ? "Ativar o bloqueio da Goolmart" : "Desativar o bloqueio da Goolmart")) setLockEnabled(next);
  };

  const leave = () => {
    if (!leaving) return setLeaving(true);
    setLockEnabled(false);
    signOut();
  };

  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { paddingTop: insets.top + space.stack, paddingHorizontal: space.inset, paddingBottom: insets.bottom + space.group }]}>
      <View className="items-center gap-inline py-inset">
        <Avatar photo={account?.photo} size={96} />
        <Text accessibilityRole="header" className="pt-stack text-[22px] font-bold text-foreground">
          {account?.name}
        </Text>
        <Text className="text-[15px] text-muted-foreground">+244 {formatPhone(account?.phone ?? "")}</Text>
      </View>

      <Row icon="pencil" label="Editar perfil" href="/profile-edit" />
      <Row icon="shippingbox" label="Entregas" href="/deliveries" />
      <Row icon="mappin" label="A minha localização" href="/location" />
      <View className="min-h-[60px] flex-row items-center gap-item border-b border-border">
        <SymbolView {...symbolProps("lock")} size={24} tintColor={c.primary} />
        <View className="flex-1">
          <Text className="text-[17px] text-foreground">Bloquear app</Text>
          <Text className="text-[13px] text-muted-foreground">Pede o código do telemóvel</Text>
        </View>
        <Switch accessibilityLabel="Bloquear app" value={locked} onValueChange={toggleLock} trackColor={{ true: c.primary }} />
      </View>
      <Row icon="questionmark.circle" label="Ajuda" href="/help" />

      <Pressable accessibilityRole="button" onPress={leave} className="min-h-[56px] flex-row items-center gap-item active:opacity-60">
        <SymbolView {...symbolProps("rectangle.portrait.and.arrow.right")} size={24} tintColor={c.destructive} />
        <Text className="text-[17px] text-destructive">{leaving ? "Toque outra vez para sair" : "Sair"}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Row({ icon, label, href }: { icon: SFSymbol; label: string; href: Href }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)} className="min-h-[60px] flex-row items-center gap-item border-b border-border active:opacity-60">
      <SymbolView {...symbolProps(icon)} size={24} tintColor={c.primary} />
      <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
    </Pressable>
  );
}
