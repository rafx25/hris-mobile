import { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, Switch, Alert, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPost, setDeviceKey } from "../api";
import { canUseBiometric, biometricLabel, hasSavedLogin, saveLogin, clearLogin, getLoginWithBiometric } from "../biometric";
import { radius, useTheme } from "../theme";
import Button from "../components/Button";
import TextField from "../components/TextField";
import Notice from "../components/Notice";

export default function LoginScreen({ onLoggedIn }) {
  const { colors, card } = useTheme();
  const styles = makeStyles(colors);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(false);
  const [step, setStep] = useState("password"); // 'password' or 'code'
  const [csrf, setCsrf] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bioLabel, setBioLabel] = useState(""); // empty means no biometric button
  const [phoneLock, setPhoneLock] = useState(false); // true if the phone has fingerprint, face or pin
  const [showPassword, setShowPassword] = useState(false);

  // show the biometric button only if the phone has a lock and a login is saved
  useEffect(() => {
    async function checkBiometric() {
      const hasLock = await canUseBiometric();
      setPhoneLock(hasLock);
      if (hasLock && (await hasSavedLogin())) {
        setBioLabel(await biometricLabel());
      }
    }
    checkBiometric();
  }, []);

  // step 1: send username and password
  async function login(user, pass, fromBiometric) {
    setLoading(true);
    setError("");
    setInfo("");

    try {
      const token = await apiGet("auth/csrf_token");
      setCsrf(token.token);

      const data = await apiPost("auth/login", {
        username: user,
        password: pass,
        csrf_token: token.token,
      });

      if (data.status && data.requires_2fa) {
        // keep these for saving the login after the code step
        setUsername(user);
        setPassword(pass);
        setStep("code");

        if (data.message) {
          setInfo(data.message);
        } else if (data.method === "email") {
          setInfo("Check your email for the code.");
        } else {
          setInfo("Enter the code from your authenticator app.");
        }
      } else if (data.status) {
        setDeviceKey(data.device_key);
        await finishLogin(user, pass, fromBiometric);
      } else {
        if (fromBiometric) {
          // saved password no longer works, make the user type it again
          await clearLogin();
          setBioLabel("");
        }
        setError(Array.isArray(data.message) ? data.message.join("\n") : data.message);
      }
    } catch (e) {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  // step 2: send the 2FA code
  async function verifyCode() {
    if (!code) {
      setError("Enter the code.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const data = await apiPost("auth/verify_2fa", {
        code,
        csrf_token: csrf,
        remember: remember ? "1" : "0",
      });

      if (data.status) {
        setDeviceKey(data.device_key);
        if (remember && phoneLock) {
          // phone is now trusted by the server, biometric sign-in skips the code
          await saveLogin(username, password);
          onLoggedIn();
        } else {
          await finishLogin(username, password, false);
        }
      } else if (data.expired) {
        backToPassword();
        setError(data.message);
      } else {
        setError(data.message);
      }
    } catch (e) {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  // send a new code to the user's email
  async function resendCode() {
    setError("");
    try {
      const data = await apiPost("auth/resend_2fa", { csrf_token: csrf });
      if (data.expired) {
        backToPassword();
        setError(data.message);
      } else if (data.status) {
        setInfo(data.message || "A new code was sent to your email.");
      } else {
        setError(data.message);
      }
    } catch (e) {
      setError("Cannot reach the server. Check your connection.");
    }
  }

  function backToPassword() {
    setStep("password");
    setCode("");
    setInfo("");
  }

  // after a good login: keep the saved login fresh, or offer to turn on biometric
  async function finishLogin(user, pass, fromBiometric) {
    if (fromBiometric) {
      onLoggedIn();
      return;
    }

    if (await hasSavedLogin()) {
      await saveLogin(user, pass);
      onLoggedIn();
      return;
    }

    if (!(await canUseBiometric())) {
      onLoggedIn();
      return;
    }

    Alert.alert("Faster sign-in", "Use your fingerprint, face or phone lock next time?", [
      { text: "Not now", style: "cancel", onPress: onLoggedIn },
      {
        text: "Enable",
        onPress: async () => {
          await saveLogin(user, pass);
          onLoggedIn();
        },
      },
    ]);
  }

  function handleLogin() {
    if (!username || !password) {
      setError("Enter your username and password.");
      return;
    }
    login(username, password, false);
  }

  async function handleBiometric() {
    const saved = await getLoginWithBiometric();
    if (!saved) {
      return; // user cancelled
    }
    login(saved.username, saved.password, true);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Image source={require("../../assets/splash-icon.png")} style={styles.logoImage} />
        </View>
        <Text style={styles.title}>PRAMS Mobile</Text>
        <Text style={styles.subtitle}>{step === "password" ? "Sign in with your PRAMS account" : "Enter your verification code"}</Text>
      </View>

      <View style={[card, styles.form]}>
        {step === "password" ? (
          <>
            <TextField icon="person-outline" placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <TextField
              icon="lock-closed-outline"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              right={
                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={10} accessibilityLabel="Show password">
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
                </Pressable>
              }
            />
          </>
        ) : (
          <>
            {info ? <Text style={styles.info}>{info}</Text> : null}
            <TextField icon="keypad-outline" placeholder="Code or backup code" value={code} onChangeText={setCode} autoCapitalize="none" autoFocus />
            <View style={styles.row}>
              <Switch value={remember} onValueChange={setRemember} trackColor={{ true: colors.accent }} />
              <Text style={styles.rowText}>{phoneLock ? "Use phone lock next time, skip the code for 15 days" : "Remember this phone for 15 days"}</Text>
            </View>
          </>
        )}

        <Notice text={error} />

        <Button title={step === "password" ? "Sign in" : "Verify"} onPress={step === "password" ? handleLogin : verifyCode} loading={loading} />

        {step === "password" && bioLabel ? <Button title={bioLabel} variant="outline" icon="finger-print" onPress={handleBiometric} disabled={loading} /> : null}

        {step === "code" ? (
          <View style={styles.links}>
            <Pressable style={styles.link} onPress={backToPassword}>
              <Text style={styles.linkText}>Back</Text>
            </Pressable>
            <Pressable style={styles.link} onPress={resendCode}>
              <Text style={styles.linkText}>Email me a new code</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: { flexGrow: 1, justifyContent: "center", padding: 24 },
    brand: { alignItems: "center", marginBottom: 24 },
    logo: { width: 72, height: 72, alignItems: "center", justifyContent: "center", marginBottom: 16 },
    logoImage: { width: 72, height: 72, resizeMode: "contain" },
    title: { fontSize: 26, fontWeight: "700", color: colors.text },
    subtitle: { fontSize: 15, color: colors.muted, marginTop: 4 },
    form: { gap: 12 },
    info: { color: colors.text2, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: 12 },
    row: { flexDirection: "row", alignItems: "center", gap: 8 },
    rowText: { flex: 1, color: colors.text2 },
    links: { flexDirection: "row", justifyContent: "space-between" },
    link: { paddingVertical: 8 },
    linkText: { color: colors.accent, fontWeight: "600" },
  });
}
