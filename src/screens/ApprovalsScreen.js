import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, messageText } from "../api";
import { useTheme } from "../theme";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import Notice from "../components/Notice";
import EmptyState from "../components/EmptyState";

// cancellation requests use another flow, the web handles those
const CANCEL_REQUEST = 1080;

// same check the server uses before showing the action buttons
function canActOn(row) {
  return row.can_act === true && row.step_action !== "upload_scan" && !row.is_delegated && Number(row.status_id) !== CANCEL_REQUEST;
}

export default function ApprovalsScreen({ navigation, onLoggedOut }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);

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
      ListHeaderComponent={
        <View>
          <Notice text={error} />
          {items.length > 0 ? <Text style={styles.count}>{items.length} waiting for you</Text> : null}
        </View>
      }
      ListEmptyComponent={error ? null : <EmptyState icon="checkmark-done-circle-outline" title="All caught up" message="Leaves waiting for your action will show here." />}
      renderItem={({ item }) => (
        <Pressable style={({ pressed }) => [card, styles.card, pressed && styles.pressed]} onPress={() => navigation.navigate("ApprovalDetail", { request: item })}>
          <View style={styles.person}>
            <Avatar name={item.full_name} />
            <View style={styles.personText}>
              <Text style={styles.name} numberOfLines={1}>
                {item.full_name}
              </Text>
              <Text style={styles.muted}>{item.office_code}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </View>
          <View style={styles.body}>
            <View style={styles.row}>
              <Text style={styles.leaveName} numberOfLines={1}>
                {item.leave_name}
              </Text>
              <Text style={styles.days}>{item.days_log} day(s)</Text>
            </View>
            <View style={styles.meta}>
              <Ionicons name="calendar-outline" size={14} color={colors.muted} />
              <Text style={styles.metaText}>{item.leave_date_range}</Text>
            </View>
            <StatusBadge tag={item.status_tag} label={item.step_label || item.status_desc} />
          </View>
        </Pressable>
      )}
    />
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    list: { padding: 16 },
    count: { color: colors.muted, fontWeight: "600", marginBottom: 12 },
    card: { marginBottom: 12 },
    pressed: { backgroundColor: colors.surface2 },
    person: { flexDirection: "row", alignItems: "center", gap: 12 },
    personText: { flex: 1 },
    name: { fontSize: 16, fontWeight: "700", color: colors.text },
    muted: { color: colors.muted, fontSize: 12 },
    body: { gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
    row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
    leaveName: { flex: 1, fontWeight: "600", color: colors.text },
    days: { color: colors.accent, fontWeight: "700" },
    meta: { flexDirection: "row", alignItems: "center", gap: 6 },
    metaText: { color: colors.text2 },
  });
}
