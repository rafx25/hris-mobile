import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../api";
import { useTheme } from "../theme";
import StatusBadge from "../components/StatusBadge";
import Notice from "../components/Notice";
import EmptyState from "../components/EmptyState";

const PAGE_SIZE = 20;

export default function RequestsScreen({ navigation, onLoggedOut }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);

  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // fetch one page, offset 0 means start from the top
  async function loadPage(offset) {
    setError("");
    try {
      const res = await apiGet(`leave_application/app_dt?limit=${PAGE_SIZE}&limit_offset=${offset}`);

      if (!Array.isArray(res.data)) {
        if (res.error === "Session Timeout") {
          onLoggedOut();
          return;
        }
        setError(res.message || "Cannot load your requests.");
        return;
      }

      setTotal(res._total_count);
      if (offset === 0) {
        setRequests(res.data);
      } else {
        setRequests((old) => [...old, ...res.data]);
      }
    } catch (e) {
      setError("Cannot reach the server. Pull down to try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }

  // first load when the screen opens
  useEffect(() => {
    loadPage(0);
  }, []);

  function handleRefresh() {
    setRefreshing(true);
    loadPage(0);
  }

  // load the next page when the user scrolls near the bottom
  function handleLoadMore() {
    if (loadingMore || requests.length >= total) {
      return;
    }
    setLoadingMore(true);
    loadPage(requests.length);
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
      data={requests}
      keyExtractor={(item) => String(item.leave_app_id)}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.3}
      ListHeaderComponent={
        error ? (
          <View style={styles.pad}>
            <Notice text={error} />
          </View>
        ) : null
      }
      ListEmptyComponent={error ? null : <EmptyState icon="document-text-outline" title="No leave requests yet" message="Leaves you file will show here." />}
      ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.more} color={colors.accent} /> : null}
      renderItem={({ item }) => (
        <Pressable style={({ pressed }) => [card, styles.card, pressed && styles.pressed]} onPress={() => navigation.navigate("RequestDetail", { request: item })}>
          <View style={styles.cardTop}>
            <Text style={styles.leaveName} numberOfLines={1}>
              {item.leave_name}
            </Text>
            <StatusBadge tag={item.status_tag} label={item.status_desc} />
          </View>
          <View style={styles.meta}>
            <Ionicons name="calendar-outline" size={14} color={colors.muted} />
            <Text style={styles.metaText}>{item.leave_date_range}</Text>
          </View>
          <View style={styles.cardBottom}>
            <Text style={styles.ref}>{item.ref_no}</Text>
            <Text style={styles.days}>{item.days_log} day(s)</Text>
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
    pad: { marginBottom: 12 },
    more: { marginVertical: 16 },
    card: { marginBottom: 12 },
    pressed: { backgroundColor: colors.surface2 },
    cardTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
    leaveName: { flex: 1, fontSize: 16, fontWeight: "600", color: colors.text },
    meta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
    metaText: { color: colors.text2, fontSize: 14 },
    cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
    ref: { color: colors.muted, fontSize: 12 },
    days: { color: colors.accent, fontWeight: "700" },
  });
}
