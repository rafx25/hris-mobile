import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, useTheme } from "../theme";

// text box with an optional icon on the left and a button on the right
export default function TextField({ icon, right, multiline, ...props }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={[styles.box, multiline && styles.boxMulti]}>
      {icon ? <Ionicons name={icon} size={20} color={colors.muted} /> : null}
      <TextInput style={[styles.input, multiline && styles.inputMulti]} placeholderTextColor={colors.muted} multiline={multiline} {...props} />
      {right}
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    box: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.md, backgroundColor: colors.surface },
    boxMulti: { alignItems: "flex-start", paddingVertical: 12 },
    input: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 12 },
    inputMulti: { minHeight: 80, paddingVertical: 0, textAlignVertical: "top" },
  });
}
