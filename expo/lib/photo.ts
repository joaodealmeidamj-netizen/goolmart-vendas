import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

/** Lets the person choose a square picture. Returns what to keep in the account, or null if they gave up. */
export async function pickPhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.6,
    base64: Platform.OS === "web",
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  if (Platform.OS === "web") return `data:${asset.mimeType ?? "image/jpeg"};base64,${asset.base64}`;
  // The picker's file is temporary. Only the name is kept: iOS moves the documents folder between updates.
  const name = `perfil-${Date.now()}.jpg`;
  await new File(asset.uri).copy(new File(Paths.document, name));
  return name;
}

export function photoUri(photo: string): string {
  if (photo.startsWith("data:")) return photo;
  return new File(new Directory(Paths.document), photo).uri;
}
