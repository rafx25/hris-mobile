import { useState } from "react";
import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { apiPost, messageText } from "../api";
import LeaveDetails from "../components/LeaveDetails";

export default function ApprovalDetailScreen({ route, navigation, onLoggedOut }) {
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
      <Text style={styles.employee}>{request.full_name}</Text>
      <Text style={styles.muted}>
        {request.office_code} · {request.step_label}
      </Text>

      <LeaveDetails request={request} />

      <Text style={styles.label}>Remarks</Text>
      <TextInput style={styles.input} value={remarks} onChangeText={setRemarks} placeholder={`Required to ${noLabel.toLowerCase()}`} multiline />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <Pressable style={[styles.button, styles.no, sending && styles.off]} onPress={() => confirm("1")} disabled={sending}>
          <Text style={styles.buttonText}>{noLabel}</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.yes, sending && styles.off]} onPress={() => confirm("0")} disabled={sending}>
          {sending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{yesLabel}</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  employee: { fontSize: 18, fontWeight: "bold" },
  muted: { color: "#888", fontSize: 12, marginBottom: 16 },
  label: { color: "#666", fontSize: 12, marginTop: 8, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#cfd8dc", borderRadius: 8, padding: 12, minHeight: 80, textAlignVertical: "top" },
  error: { color: "#c62828", marginTop: 8 },
  actions: { flexDirection: "row", gap: 12, marginTop: 20 },
  button: { flex: 1, borderRadius: 8, padding: 14, alignItems: "center" },
  yes: { backgroundColor: "#2e7d32" },
  no: { backgroundColor: "#c62828" },
  off: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
