// colors and sizes from the PRAMS web theme (assets/css/theme.css)
export const colors = {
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
  success: "#15803d",
  successSoft: "#dcfce7",
  warning: "#b45309",
  warningSoft: "#fef3c7",
  danger: "#b91c1c",
  dangerSoft: "#fee2e2",
  white: "#ffffff",
};

export const radius = { sm: 6, md: 10, lg: 14, pill: 999 };

// white card with a soft shadow, elevation is the android shadow
export const card = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: colors.border,
  padding: 16,
  shadowColor: colors.text,
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};
