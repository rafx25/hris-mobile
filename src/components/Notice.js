import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, useTheme } from "../theme";

// red box for errors, shows nothing when there is no text
export default function Notice({ text }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  if (!text) return null;

  return (
    <View style={styles.box}>
      <Ionicons name="alert-circle" size={18} color={colors.danger} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    box: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 12 },
    text: { flex: 1, color: colors.danger },
  });
}
