import { Appearance, useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";

// light colors from the PRAMS web theme (assets/css/theme.css)
const light = {
  bg: "#f4f6fa",
  surface: "#ffffff",
  surface2: "#f8fafc",
  surface3: "#f1f5f9",
  border: "#e2e8f0",
  borderStrong: "#cbd5e1",
  text: "#0f172a",
  text2: "#334155",
  muted: "#64748b",
  brand: "#1572e8",
  accent: "#1d4ed8",
  accentSoft: "#eff6ff",
  accentFill: "#1d4ed8",
  success: "#15803d",
  successSoft: "#dcfce7",
  successFill: "#15803d",
  warning: "#b45309",
  warningSoft: "#fef3c7",
  danger: "#b91c1c",
  dangerSoft: "#fee2e2",
  dangerFill: "#b91c1c",
  white: "#ffffff",
};

// dark colors from the same file, [data-bs-theme="dark"]
const dark = {
  bg: "#0b1120",
  surface: "#131c2e",
  surface2: "#182235",
  surface3: "#1e293b",
  border: "#273449",
  borderStrong: "#3b4a63",
  text: "#e2e8f0",
  text2: "#cbd5e1",
  muted: "#94a3b8",
  brand: "#1e3a8a",
  accent: "#60a5fa",
  accentSoft: "rgba(59, 130, 246, 0.14)",
  accentFill: "#2563eb",
  success: "#4ade80",
  successSoft: "rgba(34, 197, 94, 0.14)",
  successFill: "#15803d",
  warning: "#fbbf24",
  warningSoft: "rgba(245, 158, 11, 0.14)",
  danger: "#f87171",
  dangerSoft: "rgba(239, 68, 68, 0.15)",
  dangerFill: "#b91c1c",
  white: "#ffffff",
};

export const radius = { sm: 6, md: 10, lg: 14, pill: 999 };

// colors for the phone's light or dark mode, and the card style made from them
export function useTheme() {
  const isDark = useColorScheme() === "dark";
  const colors = isDark ? dark : light;

  const card = {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  };

  return { colors, card, isDark };
}

// saved choice: "system", "light" or "dark"
const MODE_KEY = "theme_mode";

export async function getThemeMode() {
  return (await SecureStore.getItemAsync(MODE_KEY)) || "system";
}

// save the choice and apply it to the whole app right away
export async function setThemeMode(mode) {
  await SecureStore.setItemAsync(MODE_KEY, mode);
  applyThemeMode(mode);
}

// "unspecified" means follow the phone again
export function applyThemeMode(mode) {
  Appearance.setColorScheme(mode === "system" ? "unspecified" : mode);
}
