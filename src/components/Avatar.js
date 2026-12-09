import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../theme";

// circle with the first letters of a name, e.g. Juan Dela Cruz = JD
export default function Avatar({ name, size = 40, onBrand }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const letters = (name || "?")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, onBrand && styles.onBrand]}>
      <Text style={[styles.text, { fontSize: size * 0.4 }, onBrand && styles.onBrandText]}>{letters}</Text>
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    circle: { alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft },
    text: { color: colors.accent, fontWeight: "700" },
    onBrand: { backgroundColor: "rgba(255,255,255,0.2)" },
    onBrandText: { color: colors.white },
  });
}
