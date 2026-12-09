import { useState } from "react";
import { ScrollView, View, Text, Alert, StyleSheet } from "react-native";
import { apiPost, messageText } from "../api";
import { useTheme } from "../theme";
import LeaveDetails from "../components/LeaveDetails";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import TextField from "../components/TextField";
import Notice from "../components/Notice";

export default function ApprovalDetailScreen({ route, navigation, onLoggedOut }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);

  const { request } = route.params;
  const [remarks, setRemarks] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // hr step validates, other steps approve
  const isHr = request.step_print_box === "hr";
  const yesLabel = isHr ? "Validate" : "Approve";
  const noLabel = isHr ? "Invalidate" : "Disapprove";

  // ask first, a decision cannot be undone from the app
  function confirm(decision) {
    if (decision === "1" && remarks.trim() === "") {
      setError(`Remarks are required to ${noLabel.toLowerCase()}.`);
      return;
    }
    const label = decision === "0" ? yesLabel : noLabel;
    Alert.alert(`${label} this leave?`, `${request.full_name}\n${request.leave_name}, ${request.leave_date_range}`, [
      { text: "Cancel", style: "cancel" },
      { text: label, onPress: () => sendDecision(decision) },
    ]);
  }

  async function sendDecision(decision) {
    setSending(true);
    setError("");
    try {
      const res = await apiPost("leave_application/submit_la_decision", {
        leave_app_id: String(request.leave_app_id),
        decision: decision,
        remarks: remarks.trim(),
      });

      if (res.status) {
        Alert.alert("Done", messageText(res));
        navigation.goBack();
      } else if (res.error === "Session Timeout") {
        onLoggedOut();
      } else {
        setError(messageText(res));
      }
    } catch (e) {
      setError("Cannot reach the server. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[card, styles.person]}>
        <Avatar name={request.full_name} size={48} />
        <View style={styles.personText}>
          <Text style={styles.employee}>{request.full_name}</Text>
          <Text style={styles.muted}>
            {request.office_code} · {request.step_label}
          </Text>
        </View>
      </View>

      <LeaveDetails request={request} />

      <View style={card}>
        <Text style={styles.label}>Remarks</Text>
        <TextField value={remarks} onChangeText={setRemarks} placeholder={`Required to ${noLabel.toLowerCase()}`} multiline />
      </View>

      <Notice text={error} />

      <View style={styles.actions}>
        <Button title={noLabel} variant="danger" icon="close" onPress={() => confirm("1")} disabled={sending} style={styles.action} />
        <Button title={yesLabel} variant="success" icon="checkmark" onPress={() => confirm("0")} loading={sending} style={styles.action} />
      </View>
    </ScrollView>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: { padding: 16, paddingBottom: 40, gap: 12 },
    person: { flexDirection: "row", alignItems: "center", gap: 12 },
    personText: { flex: 1 },
    employee: { fontSize: 17, fontWeight: "700", color: colors.text },
    muted: { color: colors.muted, fontSize: 13, marginTop: 2 },
    label: { color: colors.muted, fontSize: 13, fontWeight: "600", marginBottom: 8 },
    actions: { flexDirection: "row", gap: 12, marginTop: 4 },
    action: { flex: 1 },
  });
}
