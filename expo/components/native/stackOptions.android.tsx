import type { NativeStackNavigationOptions } from "expo-router/native-stack";

import { MaterialHeader } from "./MaterialHeader";

export const platformStackOptions: NativeStackNavigationOptions = {
  // Pages slide in and out sideways; Android turns this off when the system disables animations.
  animation: "slide_from_right",
  header: (props) => <MaterialHeader {...props} />,
};
