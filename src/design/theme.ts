import { useColorScheme } from "react-native";
import tokens from "./tokens.json";
import { usePreferences } from "../lib/preferences";
export function useTheme() {
  const mode = usePreferences((s) => s.mode);
  const system = useColorScheme();
  const dark = mode === "dark" || (mode === "system" && system === "dark");
  return { colors: dark ? tokens.dark : tokens.light, dark };
}
export const fonts = {
  regular: "Inter_400Regular",
  italic: "Inter_400Regular_Italic",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
};
