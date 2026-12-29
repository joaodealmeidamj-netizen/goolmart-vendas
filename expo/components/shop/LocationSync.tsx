import * as Location from "expo-location";
import { useEffect } from "react";
import { AppState } from "react-native";

import { saveLocation, useAccount } from "@/lib/account";
import { toAddress } from "@/lib/address";
import { useLaunched } from "@/lib/launch";

// Only the newest reading may be saved: an older, slower lookup must not overwrite it.
let latest = 0;

/** Saves the point with its street and city. The point is kept even if naming it fails (no internet, web). */
async function savePoint({ latitude, longitude, accuracy }: Location.LocationObjectCoords) {
  const reading = ++latest;
  let address;
  try {
    const [found] = await Location.reverseGeocodeAsync({ latitude, longitude });
    address = found ? toAddress(found) : undefined;
  } catch {
    address = undefined;
  }
  if (reading === latest) saveLocation({ latitude, longitude, accuracy: accuracy ?? undefined, at: Date.now(), address });
}

/** Asks for permission if needed and saves the point. False when the person refused; throws with no GPS fix. */
export async function locateNow(): Promise<boolean> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) return false;
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  await savePoint(coords);
  return true;
}

export const mapsUrl = (latitude: number, longitude: number) => `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

/**
 * Like other apps: the phone asks once for permission after sign-up, then the delivery point
 * is refreshed each time the app is opened. Only while the app is in use, never in the background.
 */
export function LocationSync() {
  const signedIn = Boolean(useAccount());
  const launched = useLaunched();

  useEffect(() => {
    if (!signedIn || !launched) return;
    const update = async () => {
      try {
        let permission = await Location.getForegroundPermissionsAsync();
        if (permission.status === "undetermined") permission = await Location.requestForegroundPermissionsAsync();
        if (!permission.granted) return;
        const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        await savePoint(coords);
      } catch {
        // GPS off or no fix: the last saved point stays.
      }
    };
    update();
    let previous = AppState.currentState;
    const change = AppState.addEventListener("change", (state) => {
      // Only a real return: the permission prompt itself just makes the app "inactive".
      if (state === "active" && previous === "background") update();
      previous = state;
    });
    return () => change.remove();
  }, [signedIn, launched]);

  return null;
}
