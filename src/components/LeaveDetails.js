import { View, Text, StyleSheet } from "react-native";
import StatusBadge from "./StatusBadge";
import { useTheme } from "../theme";

// leave info and approval history, used by my requests and for my action
export default function LeaveDetails({ request }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);
  const logs = request.approval_logs || [];

  return (
    <View style={styles.wrap}>
      <View style={card}>
        <View style={styles.head}>
          <Text style={styles.title}>{request.leave_name}</Text>
          <StatusBadge tag={request.status_tag} label={request.status_desc} />
        </View>
        <Row label="Ref No." value={request.ref_no} />
        <Row label="Dates" value={request.leave_date_range} />
        <Row label="Days" value={request.days_log} />
        <Row label="Details" value={request.leave_detail_name} />
        <Row label="Location/Reason" value={request.location_reason} />
        <Row label="Filed on" value={request.created_at || request.formatted_date_submitted} />
      </View>

      <View style={card}>
        <Text style={styles.subtitle}>Approval History</Text>
        {logs.length === 0 ? <Text style={styles.muted}>No actions yet.</Text> : null}

        {logs.map((log, index) => (
          <View key={index} style={styles.step}>
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: decisionColor(log.decision, colors) }]} />
              {index < logs.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.stepBody}>
              <Text style={styles.logName}>{log.approved_by_name || log.actor_label}</Text>
              <Text style={styles.muted}>{log.actor_label}</Text>
              {log.remarks ? <Text style={styles.remarks}>{log.remarks.trim()}</Text> : null}
              <Text style={styles.muted}>{log.created_at || log.formatted_date_created}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// one label and value line, hidden when there is no value
function Row({ label, value }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

// green for approved, red for disapproved, gray for other actions
function decisionColor(decision, colors) {
  if (String(decision) === "0") return colors.success;
  if (String(decision) === "1") return colors.danger;
  return colors.borderStrong;
}

function makeStyles(colors) {
  return StyleSheet.create({
    wrap: { gap: 12 },
    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 8 },
    title: { flex: 1, fontSize: 18, fontWeight: "700", color: colors.text },
    row: { flexDirection: "row", justifyContent: "space-between", gap: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border },
    label: { color: colors.muted, fontSize: 14 },
    value: { flex: 1, textAlign: "right", fontSize: 14, fontWeight: "500", color: colors.text },
    subtitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
    muted: { color: colors.muted, fontSize: 12 },
    step: { flexDirection: "row", gap: 12 },
    rail: { alignItems: "center", width: 12 },
    dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
    line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 4 },
    stepBody: { flex: 1, paddingBottom: 16 },
    logName: { fontWeight: "600", color: colors.text },
    remarks: { color: colors.text2, marginVertical: 4 },
  });
}
