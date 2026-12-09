import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "../theme";

// red box for errors, shows nothing when there is no text
export default function Notice({ text }) {
  if (!text) return null;

  return (
    <View style={styles.box}>
      <Ionicons name="alert-circle" size={18} color={colors.danger} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 12 },
  text: { flex: 1, color: colors.danger },
});
