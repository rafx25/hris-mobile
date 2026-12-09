import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPost, setCsrfToken } from "../api";
import { toYmd, formatDate } from "../dates";
import { radius, useTheme, getThemeMode, setThemeMode } from "../theme";
import Avatar from "../components/Avatar";
import Notice from "../components/Notice";
import EmptyState from "../components/EmptyState";

// admin sees leave approval on the web but is not part of this app's approver list
const ADMIN_ROLE = 12;

export default function HomeScreen({ navigation, onLoggedOut }) {
  const insets = useSafeAreaInsets();
  const { colors, card, isDark } = useTheme();
  const styles = makeStyles(colors);
  const [name, setName] = useState("");
  const [canApprove, setCanApprove] = useState(false);
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("system");

  // load user name, csrf token and leave credits
  async function loadData() {
    setError("");
    try {
      const me = await apiGet("auth/routes");
      if (!me.status) {
        // session is gone, back to login
        onLoggedOut();
        return;
      }

      setName(me.welcome_name);
      setCsrfToken(me.csrf_token);

      const hasApprovalPage = me.routes.some((r) => r.path === "/leave_approval");
      setCanApprove(hasApprovalPage && Number(me.emp_role_id) !== ADMIN_ROLE);

      // account still has a required step on the web (2fa setup, password, privacy)
      if (me.must_setup_2fa || me.must_change_password || me.must_accept_privacy_policy) {
        setError("Finish your account setup on the HRIS website first, then sign in again.");
        return;
      }

      const res = await apiGet("leave_application/credits_as_of?as_of=" + toYmd());
      if (!res.status) {
        setError(res.message || "Cannot load leave credits.");
        return;
      }

      // skip leave types with no balance and nothing pending
      const rows = res.data.filter((item) => Number(item.available_as_of) !== 0 || Number(item.pending_days) > 0);
      setCredits(rows);
    } catch (e) {
      setError("Cannot reach the server. Pull down to try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // ask first so a wrong tap does not sign out
  function confirmLogout() {
    Alert.alert("Log out?", "You will need to sign in again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: handleLogout },
    ]);
  }

  // end the session on the server, then go back to login
  async function handleLogout() {
    try {
      await apiPost("auth/logout", {});
    } catch (e) {
      // still leave the screen even if the server is down
    }
    onLoggedOut();
  }

  // let the user pick system, light or dark
  function chooseTheme() {
    Alert.alert(
      "Appearance",
      `Current: ${mode}`,
      [
        { text: "System", onPress: () => changeTheme("system") },
        { text: "Light", onPress: () => changeTheme("light") },
        { text: "Dark", onPress: () => changeTheme("dark") },
      ],
      { cancelable: true },
    );
  }

  async function changeTheme(value) {
    setMode(value);
    await setThemeMode(value);
  }

  function handleRefresh() {
    setRefreshing(true);
    loadData();
  }

  // first load when the screen opens
  useEffect(() => {
    loadData();
  }, []);

  // show the saved choice on the button
  useEffect(() => {
    getThemeMode().then(setMode);
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={credits}
      keyExtractor={(item) => String(item.leave_type_id)}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      ListHeaderComponent={
        <View>
          <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
            <Avatar name={name} size={48} onBrand />
            <View style={styles.heroText}>
              <Text style={styles.greet}>{greeting()}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
            </View>
            <Pressable style={styles.heroButton} onPress={chooseTheme} hitSlop={10} accessibilityLabel="Appearance">
              <Ionicons name={isDark ? "moon-outline" : "sunny-outline"} size={22} color={colors.white} />
            </Pressable>
            <Pressable style={styles.heroButton} onPress={confirmLogout} hitSlop={10} accessibilityLabel="Log out">
              <Ionicons name="log-out-outline" size={22} color={colors.white} />
            </Pressable>
          </View>

          <View style={[card, styles.actions]}>
            <Action icon="add-circle-outline" label="File Leave" onPress={() => navigation.navigate("FileLeave")} />
            <Action icon="document-text-outline" label="My Requests" onPress={() => navigation.navigate("Requests")} />
            {canApprove ? <Action icon="checkmark-done-outline" label="For My Action" onPress={() => navigation.navigate("Approvals")} /> : null}
          </View>

          <View style={styles.sectionHead}>
            <Text style={styles.section}>Leave Credits</Text>
            <Text style={styles.asOf}>As of {formatDate(new Date())}</Text>
          </View>
          {error ? (
            <View style={styles.pad}>
              <Notice text={error} />
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={error ? null : <EmptyState icon="wallet-outline" title="No leave credits yet" message="Your balances will show here once HR posts them." />}
      renderItem={({ item }) => (
        <View style={[card, styles.credit]}>
          <View style={styles.creditText}>
            <Text style={styles.creditName}>{item.leave_name}</Text>
            {Number(item.pending_days) > 0 ? <Text style={styles.pending}>{item.pending_days} day(s) pending</Text> : null}
          </View>
          <View style={styles.creditRight}>
            <Text style={styles.balance}>{formatDays(item.available_as_of)}</Text>
            <Text style={styles.unit}>available</Text>
          </View>
        </View>
      )}
    />
  );
}

// one shortcut button with an icon on top
function Action({ icon, label, onPress }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <Pressable style={({ pressed }) => [styles.action, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={24} color={colors.accent} />
      </View>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

// good morning, afternoon or evening from the phone time
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// 15.000 shows as 15, 12.625 stays 12.625
function formatDays(value) {
  return String(Number(Number(value).toFixed(3)));
}

function makeStyles(colors) {
  return StyleSheet.create({
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    list: { paddingBottom: 32 },
    hero: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.brand, paddingHorizontal: 20, paddingBottom: 56 },
    heroText: { flex: 1 },
    greet: { color: "rgba(255,255,255,0.8)", fontSize: 14 },
    name: { color: colors.white, fontSize: 20, fontWeight: "700" },
    heroButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.15)" },
    actions: { flexDirection: "row", marginHorizontal: 16, marginTop: -36, padding: 8 },
    action: { flex: 1, alignItems: "center", gap: 8, paddingVertical: 12, borderRadius: radius.md },
    pressed: { backgroundColor: colors.surface3 },
    actionIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft },
    actionText: { fontSize: 13, fontWeight: "600", color: colors.text, textAlign: "center" },
    sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
    section: { fontSize: 18, fontWeight: "700", color: colors.text },
    asOf: { fontSize: 13, color: colors.muted },
    pad: { marginHorizontal: 16, marginBottom: 12 },
    credit: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginBottom: 12 },
    creditText: { flex: 1, paddingRight: 12 },
    creditName: { fontSize: 15, fontWeight: "600", color: colors.text },
    pending: { marginTop: 4, fontSize: 13, color: colors.warning },
    creditRight: { alignItems: "flex-end" },
    balance: { fontSize: 24, fontWeight: "700", color: colors.accent },
    unit: { fontSize: 12, color: colors.muted },
  });
}
