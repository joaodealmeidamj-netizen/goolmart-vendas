import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, type TextInputProps, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionButton } from "@/components/shop/ActionButton";
import { Avatar } from "@/components/shop/Avatar";
import { useToast } from "@/components/ui/Toast";
import { signUp, useAccount } from "@/lib/account";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { pickPhoto } from "@/lib/photo";
import { setAddress, useShop } from "@/lib/shop";
import { space, useThemeColors } from "@/lib/theme";

export default function ProfileEditScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const account = useAccount();
  const { address } = useShop();
  const [name, setName] = useState(account?.name ?? "");
  const [phone, setPhone] = useState(account?.phone ?? "");
  const [photo, setPhoto] = useState(account?.photo);
  const [place, setPlace] = useState(address);

  const choose = async () => {
    try {
      const picked = await pickPhoto();
      if (picked) setPhoto(picked);
    } catch {
      toast.show({ message: "Não foi possível abrir a foto" });
    }
  };

  const save = () => {
    if (name.trim().length < 2) return toast.show({ message: "Escreva o seu nome" });
    if (!/^9\d{8}$/.test(phone)) return toast.show({ message: "O número deve ter 9 dígitos e começar por 9" });
    signUp({ ...account, name: name.trim(), phone, photo });
    setAddress(place.trim());
    success();
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView className="bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { padding: space.margin, gap: space.inset, paddingBottom: insets.bottom + space.group }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mudar foto de perfil" onPress={choose} className="items-center gap-stack active:opacity-70">
          <Avatar photo={photo} size={112} />
          <Text className="text-[15px] font-semibold text-primary">{photo ? "Mudar foto" : "Adicionar foto"}</Text>
        </Pressable>
        <Field label="Nome" value={name} onChangeText={setName} maxLength={40} autoCapitalize="words" />
        <Field label="Telefone (+244)" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 9))} keyboardType="number-pad" />
        <Field label="Referência de entrega" value={place} onChangeText={setPlace} autoComplete="street-address" />
        <ActionButton label="Guardar" onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, ...input }: { label: string } & TextInputProps) {
  const c = useThemeColors();
  return (
    <View>
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <TextInput accessibilityLabel={label} className="min-h-[48px] border-b-2 border-primary text-[17px] text-foreground" placeholderTextColor={c.mutedForeground} {...input} />
    </View>
  );
}
