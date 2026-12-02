import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { apiGet, messageText } from "../api";
import StatusBadge from "../components/StatusBadge";

// cancellation requests use another flow, the web handles those
const CANCEL_REQUEST = 1080;

// same check the server uses before showing the action buttons
function canActOn(row) {
  return row.can_act === true && row.step_action !== "upload_scan" && !row.is_delegated && Number(row.status_id) !== CANCEL_REQUEST;
}

export default function ApprovalsScreen({ navigation, onLoggedOut }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  async function loadList() {
    setError("");
    try {
      // first 100 only, the server puts the ones waiting for you on top
      const res = await apiGet("leave_application/get_la_approval_dt?limit=100&limit_offset=0");
      if (!Array.isArray(res.data)) {
        if (res.error === "Session Timeout") {
          onLoggedOut();
          return;
        }
        setError(messageText(res));
        return;
      }
      setItems(res.data.filter(canActOn));
    } catch (e) {
      setError("Cannot reach the server. Pull down to try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // reload every time this screen shows, so acted requests drop off the list
  useEffect(() => {
    return navigation.addListener("focus", loadList);
  }, [navigation]);

  function handleRefresh() {
    setRefreshing(true);
    loadList();
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => String(item.leave_app_id)}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : null}
      ListEmptyComponent={error ? null : <Text style={styles.empty}>Nothing waiting for you. 🎉</Text>}
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => navigation.navigate("ApprovalDetail", { request: item })}>
          <Text style={styles.name}>{item.full_name}</Text>
          <Text style={styles.muted}>{item.office_code}</Text>
          <View style={styles.cardTop}>
            <Text style={styles.leaveName}>{item.leave_name}</Text>
            <Text style={styles.days}>{item.days_log} day(s)</Text>
          </View>
          <Text style={styles.dates}>{item.leave_date_range}</Text>
          <StatusBadge tag={item.status_tag} label={item.step_label || item.status_desc} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 16 },
  error: { color: "#c62828", marginBottom: 12 },
  empty: { color: "#666", textAlign: "center", marginTop: 32 },
  card: { backgroundColor: "#f5f7fa", borderRadius: 12, padding: 16, marginBottom: 12 },
  name: { fontSize: 16, fontWeight: "bold" },
  muted: { color: "#888", fontSize: 12, marginBottom: 8 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  leaveName: { fontWeight: "600", flex: 1 },
  days: { color: "#1565c0", fontWeight: "600" },
  dates: { color: "#444", marginBottom: 8 },
});
