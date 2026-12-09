import { useEffect, useState } from "react";
import { ScrollView, View, Text, Pressable, ActivityIndicator, Alert, StyleSheet } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPostForm, messageText } from "../api";
import { toYmd, formatDate } from "../dates";
import { radius, useTheme } from "../theme";
import Button from "../components/Button";
import TextField from "../components/TextField";
import Notice from "../components/Notice";

// leave types that always ask for a reason
const REASON_TYPE = [110];

// leave ids and detail id used by the attachment rules
const SICK_LEAVE = 102;
const MATERNITY_LEAVE = 103;
const SPECIAL_LEAVE_WOMEN = 110;
const WELLNESS_LEAVE = 113;
const ABROAD_DETAIL = 201;

export default function FileLeaveScreen({ navigation, onLoggedOut }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);

  const [types, setTypes] = useState([]);
  const [typeId, setTypeId] = useState(null);
  const [details, setDetails] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [start, setStart] = useState(new Date());
  const [end, setEnd] = useState(new Date());
  const [picking, setPicking] = useState(null);
  const [halfDay, setHalfDay] = useState(false);
  const [amPm, setAmPm] = useState("AM");
  const [reason, setReason] = useState("");
  const [days, setDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);

  // leave types for the picker
  useEffect(() => {
    loadTypes();
  }, []);

  async function loadTypes() {
    try {
      const res = await apiGet("fetch/get_leave_type_list");
      if (Array.isArray(res)) {
        setTypes(res);
      } else if (res.error === "Session Timeout") {
        onLoggedOut();
      } else {
        setError(messageText(res));
      }
    } catch (e) {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  }

  // details change every time a new leave type is picked
  useEffect(() => {
    if (!typeId) return;
    setDetailId(null);
    setFile(null);
    apiGet(`leave_application/leave_detail_selection?leave_type_id=${typeId}`)
      .then((res) => setDetails(res.status ? res.data : []))
      .catch(() => setDetails([]));
  }, [typeId]);

  // ask the server how many days, it knows holidays and work schedule
  useEffect(() => {
    if (!typeId) return;
    if (halfDay) {
      setDays(0.5);
      return;
    }
    apiGet(`leave_application/compute_days?start_date=${toYmd(start)}&end_date=${toYmd(end)}&leave_type_id=${typeId}`)
      .then((res) => {
        if (res.status) {
          setDays(Number(res.data.total_days));
          setError("");
        } else {
          setDays(0);
          setError(messageText(res));
        }
      })
      .catch(() => setDays(0));
  }, [typeId, start, end, halfDay]);

  // a date was picked, save it to start or end
  function handleDate(event, date) {
    const field = picking;
    setPicking(null);
    if (!date) return;

    if (field === "start") {
      setStart(date);
      if (toYmd(date) > toYmd(end)) setEnd(date);
    } else {
      setEnd(toYmd(date) < toYmd(start) ? start : date);
    }
  }

  // let the user pick a pdf or photo from the phone
  async function pickFile() {
    const pdfOnly = typeId === MATERNITY_LEAVE;
    const result = await DocumentPicker.getDocumentAsync({
      type: pdfOnly ? "application/pdf" : ["image/jpeg", "image/png", "application/pdf"],
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const picked = result.assets[0];
    const maxMb = pdfOnly ? 5 : 3;
    if (picked.size > maxMb * 1024 * 1024) {
      setError(`File is too big. Max ${maxMb} MB.`);
      return;
    }
    setError("");
    setFile(picked);
  }

  // take a photo of the document with the camera
  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError("Allow camera access in your phone settings to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (result.canceled) return;

    const photo = result.assets[0];
    if (photo.fileSize && photo.fileSize > 3 * 1024 * 1024) {
      setError("Photo is too big. Max 3 MB.");
      return;
    }
    setError("");
    setFile({
      uri: photo.uri,
      name: photo.fileName || `photo-${Date.now()}.jpg`,
      mimeType: photo.mimeType || "image/jpeg",
    });
  }

  async function handleSubmit() {
    if (!typeId) {
      setError("Pick a leave type");
      return;
    }

    if (needsFile && !file) {
      setError("Attach a file for this leave.");
      return;
    }

    setSending(true);
    setError("");
    try {
      const form = new FormData();
      form.append("leave_type_id", String(typeId));
      form.append("leave_detail_id", detailId ? String(detailId) : "");
      form.append("start_date", toYmd(start));
      form.append("end_date", toYmd(halfDay ? start : end));
      form.append("total_days", String(days));
      form.append("day_type", halfDay ? "HALF" : "WHOLE");
      form.append("am_pm", halfDay ? amPm : "");
      form.append("location_reason", reason);
      if (file) {
        form.append("attachment", { uri: file.uri, name: file.name, type: file.mimeType });
      }

      const res = await apiPostForm("leave_application/submit_leave_request", form);

      if (res.status) {
        Alert.alert("Leave filed", messageText(res));
        navigation.replace("Requests");
      } else if (res.error === "Session Timeout") {
        onLoggedOut();
      } else {
        setError(messageText(res));
      }
    } catch (e) {
      console.log(e);
      setError("Cannot reach the server. Try again.");
    } finally {
      setSending(false);
    }
  }

  const detail = details.find((d) => Number(d.leave_detail_id) === detailId);
  const metaType = (detail?.meta_type || "").toUpperCase();
  const needsReason = REASON_TYPE.includes(typeId) || metaType === "LOCATION" || metaType === "REASON";
  const reasonLabel = metaType === "LOCATION" ? "Location" : "Reason";
  const needsFile = (typeId === SICK_LEAVE && days >= 5) || typeId === MATERNITY_LEAVE || typeId === SPECIAL_LEAVE_WOMEN || (detailId === ABROAD_DETAIL && typeId !== WELLNESS_LEAVE);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={card}>
        <Text style={styles.cardTitle}>Leave</Text>
        <Text style={styles.label}>Leave type</Text>
        <View style={styles.chips}>
          {types.map((t) => (
            <Chip key={t.id} label={t.name} active={Number(t.id) === typeId} onPress={() => setTypeId(Number(t.id))} />
          ))}
        </View>

        {details.length > 0 ? (
          <>
            <Text style={styles.label}>Details</Text>
            <View style={styles.chips}>
              {details.map((d) => (
                <Chip key={d.leave_detail_id} label={d.detail} active={Number(d.leave_detail_id) === detailId} onPress={() => setDetailId(Number(d.leave_detail_id))} />
              ))}
            </View>
          </>
        ) : null}

        {needsReason ? (
          <>
            <Text style={styles.label}>{reasonLabel}</Text>
            <TextField value={reason} onChangeText={setReason} placeholder={`Enter ${reasonLabel.toLowerCase()}`} multiline />
          </>
        ) : null}
      </View>

      <View style={card}>
        <Text style={styles.cardTitle}>Dates</Text>
        <View style={[styles.chips, styles.space]}>
          <Chip label="Whole Day" active={!halfDay} onPress={() => setHalfDay(false)} />
          <Chip label="Half Day" active={halfDay} onPress={() => setHalfDay(true)} />
          {halfDay ? <Chip label="AM" active={amPm === "AM"} onPress={() => setAmPm("AM")} /> : null}
          {halfDay ? <Chip label="PM" active={amPm === "PM"} onPress={() => setAmPm("PM")} /> : null}
        </View>
        <View style={styles.dateRow}>
          <DateBox label={halfDay ? "Date" : "Start"} value={start} onPress={() => setPicking("start")} />
          {!halfDay ? <DateBox label="End" value={end} onPress={() => setPicking("end")} /> : null}
        </View>
        {picking ? <DateTimePicker value={picking === "start" ? start : end} mode="date" onValueChange={handleDate} onDismiss={() => setPicking(null)} /> : null}
      </View>

      <View style={card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Attachment</Text>
          <Text style={[styles.tag, needsFile && styles.tagRequired]}>{needsFile ? "Required" : "Optional"}</Text>
        </View>
        {file ? (
          <View style={styles.fileRow}>
            <Ionicons name={file.mimeType === "application/pdf" ? "document-outline" : "image-outline"} size={20} color={colors.accent} />
            <Text style={styles.fileName} numberOfLines={1}>
              {file.name}
            </Text>
            <Pressable onPress={() => setFile(null)} hitSlop={10} accessibilityLabel="Remove file">
              <Ionicons name="close-circle" size={22} color={colors.muted} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.pickRow}>
            <Button title="Choose file" variant="outline" icon="folder-open-outline" onPress={pickFile} style={styles.pickButton} />
            {typeId !== MATERNITY_LEAVE ? <Button title="Take photo" variant="outline" icon="camera-outline" onPress={takePhoto} style={styles.pickButton} /> : null}
          </View>
        )}
        <Text style={styles.hint}>{typeId === MATERNITY_LEAVE ? "PDF only, max 5 MB" : "JPG, PNG or PDF, max 3 MB"}</Text>
      </View>

      <Notice text={error} />

      <View style={[card, styles.summary]}>
        <View>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>{days} day(s)</Text>
        </View>
        <Button title="Submit" icon="send" onPress={handleSubmit} loading={sending} style={styles.submit} />
      </View>
    </ScrollView>
  );
}

// small pill button for picking one choice
function Chip({ label, active, onPress }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

// date box that opens the calendar
function DateBox({ label, value, onPress }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <Pressable style={styles.dateBox} onPress={onPress}>
      <Text style={styles.dateLabel}>{label}</Text>
      <View style={styles.dateValue}>
        <Ionicons name="calendar-outline" size={18} color={colors.accent} />
        <Text style={styles.dateText}>{formatDate(value)}</Text>
      </View>
    </Pressable>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
    container: { padding: 16, paddingBottom: 40, gap: 12 },
    cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    tag: { fontSize: 12, fontWeight: "600", color: colors.muted },
    tagRequired: { color: colors.danger },
    label: { color: colors.muted, fontSize: 13, fontWeight: "600", marginTop: 12, marginBottom: 8 },
    space: { marginTop: 12 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: { borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.surface },
    chipActive: { backgroundColor: colors.accentFill, borderColor: colors.accentFill },
    chipText: { color: colors.text2, fontWeight: "500" },
    chipTextActive: { color: colors.white, fontWeight: "600" },
    dateRow: { flexDirection: "row", gap: 12, marginTop: 12 },
    dateBox: { flex: 1, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.md, padding: 12 },
    dateLabel: { color: colors.muted, fontSize: 12 },
    dateValue: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
    dateText: { fontSize: 15, fontWeight: "600", color: colors.text },
    fileRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.accentSoft },
    fileName: { flex: 1, color: colors.text },
    pickRow: { flexDirection: "row", gap: 12, marginTop: 12 },
    pickButton: { flex: 1 },
    hint: { color: colors.muted, fontSize: 12, marginTop: 8 },
    summary: { flexDirection: "row", alignItems: "center", gap: 16 },
    summaryLabel: { color: colors.muted, fontSize: 12 },
    summaryValue: { fontSize: 20, fontWeight: "700", color: colors.text },
    submit: { flex: 1 },
  });
}
