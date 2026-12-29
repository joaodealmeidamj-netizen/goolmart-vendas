// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { BarlowCondensed_700Bold, useFonts } from "@expo-google-fonts/barlow-condensed";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { AppLock } from "../components/shop/AppLock";
import { LocationSync } from "../components/shop/LocationSync";
import { LaunchSplash } from "../components/shop/LaunchSplash";
import { ExpandHost } from "../components/ui/ExpandCard";
import { useAccount } from "../lib/account";
import { useLockEnabled } from "../lib/lock";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { navigationThemes, palette, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

// Without these, Android shows its dark window background while the app loads and between screens.
SystemUI.setBackgroundColorAsync(palette.light.background).catch(() => {});
// The system's launch screen stays until the app's own is drawn (LaunchSplash hides it).
SplashScreen.preventAutoHideAsync().catch(() => {});

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const colors = useThemeColors();
  const account = useAccount();
  const lockEnabled = useLockEnabled();
  // The shelf-label lettering; the app still opens in the system face if it fails to load.
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_700Bold });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (account === undefined || lockEnabled === undefined || !entranceReady || (!fontsLoaded && !fontError)) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      headerBackButtonDisplayMode: "minimal",
                      headerShadowVisible: false,
                      headerStyle: Platform.OS === "web" ? { backgroundColor: colors.background } : undefined,
                      contentStyle: { backgroundColor: colors.background },
                      ...platformStackOptions,
                    }}
                  >
                    <Stack.Protected guard={account === null}>
                      <Stack.Screen name="welcome" options={{ animation: "fade" }} />
                    </Stack.Protected>
                    <Stack.Protected guard={account !== null}>
                      <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
                      <Stack.Screen name="deliveries" options={{ headerShown: true, title: "Entregas" }} />
                      <Stack.Screen name="offers" options={{ headerShown: true, title: "Ofertas da semana" }} />
                      <Stack.Screen name="profile-edit" options={{ headerShown: true, title: "Editar perfil" }} />
                      <Stack.Screen name="location" options={{ headerShown: true, title: "A minha localização" }} />
                      <Stack.Screen name="notifications" options={{ headerShown: true, title: "Notificações" }} />
                      <Stack.Screen name="help" options={{ headerShown: true, title: "Ajuda" }} />
                      <Stack.Screen name="checkout" options={{ headerShown: true, title: "Finalizar pedido" }} />
                      <Stack.Screen name="order/[id]" options={{ headerShown: true, title: "Pedido" }} />
                    </Stack.Protected>
                  </Stack>
                </ExpandHost>
                <ToastHost />
                <LocationSync />
                <AppLock />
                <LaunchSplash />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
