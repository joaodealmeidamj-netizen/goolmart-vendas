import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/** Who is shopping. Kept on the phone only; the number is not verified until SMS codes are added. */
export type Place = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  at: number;
  /** Named by the phone's geocoder; missing when offline or on the web. */
  address?: { street?: string; district?: string; city?: string; province?: string };
};
export type Account = { phone: string; name: string; photo?: string; location?: Place };

const KEY = "goolmart:account:v1";
// undefined while storage is still answering.
let account: Account | null | undefined;
const listeners = new Set<() => void>();
function set(next: Account | null) {
  account = next;
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

AsyncStorage.getItem(KEY)
  .then((raw) => set(raw ? (JSON.parse(raw) as Account) : null))
  .catch(() => set(null));

const read = () => account;
export const useAccount = () => useSyncExternalStore(subscribe, read, read);

export function signUp(next: Account) {
  set(next);
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

export function saveLocation(location: Place | undefined) {
  if (account) signUp({ ...account, location });
}

export function signOut() {
  set(null);
  AsyncStorage.removeItem(KEY).catch(() => {});
}

/** "923456789" → "923 456 789". */
export const formatPhone = (digits: string) => digits.replace(/(\d{3})(?=\d)/g, "$1 ");
