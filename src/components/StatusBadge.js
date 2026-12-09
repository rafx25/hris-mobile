import { View, Text, StyleSheet } from "react-native";
import { radius, useTheme } from "../theme";

export default function StatusBadge({ tag, label }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  // color per status group from the api (status_tag)
  const COLORS = {
    ongoing: { bg: colors.warningSoft, text: colors.warning },
    approved: { bg: colors.successSoft, text: colors.success },
    disapproved: { bg: colors.dangerSoft, text: colors.danger },
    unknown: { bg: colors.surface3, text: colors.muted },
  };
  const color = COLORS[tag] || COLORS.unknown;

  return (
    <View style={[styles.badge, { backgroundColor: color.bg }]}>
      <View style={[styles.dot, { backgroundColor: color.text }]} />
      <Text style={[styles.text, { color: color.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    badge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", maxWidth: 200, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
    dot: { width: 6, height: 6, borderRadius: 3 },
    text: { flexShrink: 1, fontSize: 12, fontWeight: "600" },
  });
}
