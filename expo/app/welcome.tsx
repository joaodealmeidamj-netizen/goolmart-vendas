import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatPhone, signUp } from "@/lib/account";
import { success } from "@/lib/haptics";
import { setLogoTarget, useLaunched } from "@/lib/launch";
import { READABLE_WIDTH } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const LOGO = 112;

export default function WelcomeScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const width = Math.min(window.width, READABLE_WIDTH);
  const launched = useLaunched();
  const logo = useRef<ComponentRef<typeof View>>(null);
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const phoneOk = /^9\d{8}$/.test(phone);
  const nameOk = name.trim().length >= 2;
  const ready = step === 0 ? phoneOk : nameOk;

  // The two steps sit side by side and slide as one, so going back retraces the same path.
  const position = useSharedValue(0);
  useEffect(() => {
    position.value = withSpring(step, { duration: 550, dampingRatio: 1 });
  }, [step, position]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: -position.value * width }] }));

  useEffect(() => {
    if (step === 0) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      setStep(0);
      return true;
    });
    return () => back.remove();
  }, [step]);

  const next = () => {
    if (!ready) return;
    success();
    Keyboard.dismiss();
    if (step === 0) setStep(1);
    else signUp({ phone, name: name.trim() });
  };

  if (!started) {
    // Measures come from the 837 × 1879 artwork; short screens shrink it so nothing overlaps.
    const art = Math.min(width, window.height * 0.47);
    const s = art / 837;
    return (
      <View className="flex-1 items-center overflow-hidden" style={{ backgroundColor: "#FFFFFF" }}>
        <StatusBar style="dark" />
        <Image source={require("../assets/welcome/top.png")} style={{ width: art, height: 945 * s }} accessibilityLabel="Goolmart" />
        <Image source={require("../assets/welcome/bottom.png")} style={{ position: "absolute", bottom: 0, width: art, height: 689 * s }} />
        <View className="items-center" style={{ width: art, marginTop: 25 * s }}>
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 60 * s, fontWeight: "800", color: "#0A0A0A" }}>
            Bem-vindo à Goolmart
          </Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 14 * s, fontSize: 36 * s, color: "#58585A" }}>
            Faz as tuas compras e recebe-as onde estás.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setStarted(true)}
          className="items-center justify-center rounded-full active:opacity-80"
          style={{ position: "absolute", bottom: Math.max(insets.bottom + 8, 127 * s), width: 738 * s, height: Math.max(48, 126 * s), backgroundColor: "#0A8D00" }}
        >
          <Text style={{ fontSize: 42 * s, fontWeight: "700", color: "#FFFFFF" }}>Continuar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(350)} style={{ flex: 1, backgroundColor: c.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }}
      >
        <View
          ref={logo}
          style={{ width: LOGO, height: LOGO, opacity: launched ? 1 : 0 }}
          onLayout={() => logo.current?.measureInWindow((x, y) => setLogoTarget({ x, y, size: LOGO }))}
        >
          <Image source={require("../assets/icon.png")} style={{ width: LOGO, height: LOGO, borderRadius: LOGO / 4 }} accessibilityLabel="Goolmart" />
        </View>

        <View style={{ width, overflow: "hidden" }}>
          <Animated.View style={[{ flexDirection: "row", width: width * 2 }, slide]}>
            <View style={{ width }} className="items-center px-margin pt-inset" aria-hidden={step !== 0} importantForAccessibility={step === 0 ? "auto" : "no-hide-descendants"}>
              <Text accessibilityRole="header" className="text-center text-[24px] font-bold text-foreground">
                O teu número
              </Text>
              <Text className="pt-stack text-center text-[15px] text-muted-foreground">Escreve o teu número de telefone</Text>
              <View className="w-full flex-row gap-item pt-group">
                <View className="min-h-[52px] flex-row items-center gap-stack border-b-2 border-primary">
                  <Image source={require("../assets/angola.png")} style={{ width: 33, height: 22, borderRadius: 3 }} accessibilityLabel="Angola" />
                  <Text className="text-[20px] text-foreground">+244</Text>
                </View>
                <TextInput
                  accessibilityLabel="Número de telefone"
                  className="min-h-[52px] min-w-0 flex-1 border-b-2 border-primary text-[20px] text-foreground"
                  placeholder="923 456 789"
                  placeholderTextColor={c.mutedForeground}
                  keyboardType="number-pad"
                  autoComplete="tel"
                  editable={step === 0}
                  value={formatPhone(phone)}
                  onChangeText={(text) => {
                    const digits = text.replace(/\D/g, "");
                    // Autofill brings the country code along; the field already shows it.
                    setPhone((digits.length > 9 && digits.startsWith("244") ? digits.slice(3) : digits).slice(0, 9));
                  }}
                  onSubmitEditing={next}
                />
              </View>
              {phone.length === 9 && !phoneOk ? <Text className="pt-stack text-[13px] text-destructive">O número deve começar por 9.</Text> : null}
            </View>

            <View style={{ width }} className="items-center px-margin pt-inset" aria-hidden={step !== 1} importantForAccessibility={step === 1 ? "auto" : "no-hide-descendants"}>
              <Text accessibilityRole="header" className="text-center text-[24px] font-bold text-foreground">
                Como te chamas?
              </Text>
              <Text className="pt-stack text-center text-[15px] text-muted-foreground">Só para sabermos a quem entregar</Text>
              <TextInput
                accessibilityLabel="O teu nome"
                className="mt-group min-h-[52px] w-full border-b-2 border-primary text-[20px] text-foreground"
                placeholder="O teu nome"
                placeholderTextColor={c.mutedForeground}
                autoCapitalize="words"
                autoComplete="name"
                maxLength={40}
                editable={step === 1}
                value={name}
                onChangeText={setName}
                onSubmitEditing={next}
              />
              <Pressable accessibilityRole="button" onPress={() => setStep(0)} className="min-h-[44px] justify-center pt-stack">
                <Text className="text-[14px] font-semibold text-foreground">‹ Mudar número</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>

        <View className="flex-1" />
        <View style={{ width }} className="px-margin pt-inset">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !ready }}
            disabled={!ready}
            onPress={next}
            className={cn("min-h-[54px] items-center justify-center rounded-full bg-primary active:opacity-80", !ready && "opacity-40")}
          >
            <Text className="text-[17px] font-bold text-primary-foreground">{step === 0 ? "Continuar" : "Começar a comprar"}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </Animated.View>
  );
}
