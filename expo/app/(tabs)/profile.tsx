import { type Href, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";

import { Avatar } from "@/components/shop/Avatar";
import { useTabScreenInsets } from "@/components/shop/useTabScreenInsets";
import { useToast } from "@/components/ui/Toast";
import { formatPhone, signOut, useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { canLock, setLockEnabled, unlock, useLockEnabled } from "@/lib/lock";
import { symbolProps } from "@/lib/symbols";
import { useShop } from "@/lib/shop";
import { space, useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const insets = useTabScreenInsets();
  const c = useThemeColors();
  const toast = useToast();
  const account = useAccount();
  // The example orders the app starts with are not the person's own.
  const orders = useShop().orders.filter((o) => !o.sample).length;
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
    <ScrollView
      style={{ backgroundColor: GROUND }}
      contentContainerStyle={[readable, { paddingTop: insets.top + space.item, paddingHorizontal: space.inset, paddingBottom: insets.bottom + space.group, gap: space.item }]}
    >
      <Text accessibilityRole="header" className="text-[24px] font-bold text-foreground">
        Meu perfil
      </Text>

      <Pressable accessibilityRole="button" accessibilityLabel="Editar perfil" onPress={() => router.push("/profile-edit")} className="flex-row items-center gap-inset rounded-hero bg-background p-inset active:opacity-70">
        <Avatar photo={account?.photo} size={72} />
        <View className="flex-1">
          <Text className="text-[19px] font-bold text-foreground" numberOfLines={1}>
            {account?.name}
          </Text>
          <Text className="text-[14px] text-muted-foreground">+244 {formatPhone(account?.phone ?? "")}</Text>
          <Text className="pt-inline text-[14px] font-semibold text-primary">Conta Goolmart</Text>
        </View>
        <SymbolView {...symbolProps("pencil")} size={22} tintColor={c.mutedForeground} />
      </Pressable>

      <Pressable accessibilityRole="button" onPress={() => router.push("/deliveries")} className="rounded-hero bg-background p-inset active:opacity-70">
        <Text className="text-[26px] font-bold text-foreground">{orders}</Text>
        <Text className="text-[14px] text-muted-foreground">{orders === 1 ? "Encomenda" : "Encomendas"}</Text>
      </Pressable>

      <Section title="As minhas compras">
        <Row icon="shippingbox" label="As minhas encomendas" detail="Ver compras e entregas" href="/deliveries" />
        <Row icon="mappin" label="A minha localização" detail="Ponto de entrega no mapa" href="/location" />
      </Section>

      <Section title="Conta e segurança">
        <Row icon="person" label="Dados pessoais" detail="Foto, nome, telefone e morada" href="/profile-edit" />
        <View className="min-h-[60px] flex-row items-center gap-item">
          <SymbolView {...symbolProps("lock")} size={24} tintColor={c.mutedForeground} />
          <View className="flex-1">
            <Text className="text-[16px] font-semibold text-foreground">Bloquear app</Text>
            <Text className="text-[13px] text-muted-foreground">Pede o código do telemóvel</Text>
          </View>
          <Switch accessibilityLabel="Bloquear app" value={locked} onValueChange={toggleLock} trackColor={{ true: c.primary }} />
        </View>
      </Section>

      <Section title="Ajuda">
        <Row icon="questionmark.circle" label="Perguntas frequentes" detail="Entregas e bloqueio da app" href="/help" />
      </Section>

      <Pressable accessibilityRole="button" onPress={leave} className="min-h-[48px] justify-center active:opacity-60">
        <Text className="text-[16px] font-semibold text-destructive">{leaving ? "Toque outra vez para terminar" : "Terminar sessão"}</Text>
      </Pressable>
    </ScrollView>
  );
}

/** The pale ground the white cards sit on. */
const GROUND = "#f1f2f4";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="rounded-hero bg-background px-inset pb-stack pt-inset">
      <Text accessibilityRole="header" className="pb-stack text-[17px] font-bold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Row({ icon, label, detail, href }: { icon: SFSymbol; label: string; detail: string; href: Href }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)} className="min-h-[60px] flex-row items-center gap-item active:opacity-60">
      <SymbolView {...symbolProps(icon)} size={24} tintColor={c.mutedForeground} />
      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-foreground">{label}</Text>
        <Text className="text-[13px] text-muted-foreground">{detail}</Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
    </Pressable>
  );
}
