import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, useTheme } from "../theme";

// main button: solid for main actions, outline for the less important one
export default function Button({ title, onPress, variant = "primary", icon, loading, disabled, style }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const textColor = variant === "outline" ? colors.accent : colors.white;

  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.base, styles[variant], (pressed || disabled || loading) && styles.dim, style]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
          <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    base: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", minHeight: 48, paddingHorizontal: 16, borderRadius: radius.md },
    primary: { backgroundColor: colors.accentFill },
    success: { backgroundColor: colors.successFill },
    danger: { backgroundColor: colors.dangerFill },
    outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong },
    dim: { opacity: 0.7 },
    text: { fontSize: 16, fontWeight: "600" },
  });
}
