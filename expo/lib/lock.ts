import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

const KEY = "goolmart:lock:v1";
// undefined while storage is still answering.
let enabled: boolean | undefined;
const listeners = new Set<() => void>();
function set(next: boolean) {
  enabled = next;
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

AsyncStorage.getItem(KEY)
  .then((raw) => set(raw === "1"))
  .catch(() => set(false));

const read = () => enabled;
export const useLockEnabled = () => useSyncExternalStore(subscribe, read, read);

export function setLockEnabled(next: boolean) {
  set(next);
  AsyncStorage.setItem(KEY, next ? "1" : "0").catch(() => {});
}

/** Whether the phone has a code, pattern or biometrics to lock with. Browsers have none. */
export async function canLock(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  return (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;
}

/** Asks for the phone's own lock. The app never sees or stores the code. */
export async function unlock(reason: string): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: "Cancelar", disableDeviceFallback: false });
  return result.success;
}
