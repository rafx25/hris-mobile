import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme";

// big icon and message for an empty list
export default function EmptyState({ icon, title, message }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.box}>
      <View style={styles.circle}>
        <Ionicons name={icon} size={28} color={colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    box: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 32 },
    circle: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft, marginBottom: 16 },
    title: { fontSize: 16, fontWeight: "700", color: colors.text, textAlign: "center" },
    message: { color: colors.muted, textAlign: "center", marginTop: 4 },
  });
}
