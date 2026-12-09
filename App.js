import { useEffect, useState } from "react";
import { Alert } from "react-native";
import * as Updates from "expo-updates";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { useTheme, getThemeMode, applyThemeMode } from "./src/theme";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import RequestsScreen from "./src/screens/RequestsScreen";
import RequestDetailScreen from "./src/screens/RequestDetailScreen";
import FileLeaveScreen from "./src/screens/FileLeaveScreen";
import ApprovalsScreen from "./src/screens/ApprovalsScreen";
import ApprovalDetailScreen from "./src/screens/ApprovalDetailScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const { colors, isDark } = useTheme();

  // use the saved light or dark choice when the app opens
  useEffect(() => {
    getThemeMode().then(applyThemeMode);
  }, []);

  // check for a new version every time the app opens
  useEffect(() => {
    checkForUpdate();
  }, []);

  // react navigation colors follow the app theme
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.bg,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  // same header look on every screen
  const screenOptions = {
    headerShadowVisible: false,
    headerTitleStyle: { fontWeight: "700" },
    headerBackButtonDisplayMode: "minimal",
    statusBarStyle: isDark ? "light" : "dark",
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={screenOptions}>
          {loggedIn ? (
            <>
              <Stack.Screen name="Home" options={{ headerShown: false, statusBarStyle: "light" }}>
                {(props) => <HomeScreen {...props} onLoggedOut={() => setLoggedIn(false)} />}
              </Stack.Screen>
              <Stack.Screen name="Requests" options={{ title: "My Leave Requests" }}>
                {(props) => <RequestsScreen {...props} onLoggedOut={() => setLoggedIn(false)} />}
              </Stack.Screen>
              <Stack.Screen name="RequestDetail" component={RequestDetailScreen} options={{ title: "Request Details" }} />
              <Stack.Screen name="FileLeave" options={{ title: "File Leave" }}>
                {(props) => <FileLeaveScreen {...props} onLoggedOut={() => setLoggedIn(false)} />}
              </Stack.Screen>
              <Stack.Screen name="Approvals" options={{ title: "For My Action" }}>
                {(props) => <ApprovalsScreen {...props} onLoggedOut={() => setLoggedIn(false)} />}
              </Stack.Screen>
              <Stack.Screen name="ApprovalDetail" options={{ title: "Review Leave" }}>
                {(props) => <ApprovalDetailScreen {...props} onLoggedOut={() => setLoggedIn(false)} />}
              </Stack.Screen>
            </>
          ) : (
            <Stack.Screen name="Login" options={{ headerShown: false }}>
              {(props) => <LoginScreen {...props} onLoggedIn={() => setLoggedIn(true)} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// download a new version and ask the user to restart
async function checkForUpdate() {
  // expo go and dev mode have no updates
  if (__DEV__ || !Updates.isEnabled) return;
  try {
    const result = await Updates.checkForUpdateAsync();
    if (!result.isAvailable) return;
    await Updates.fetchUpdateAsync();
    Alert.alert("Update available", "A new version of PRAMS Mobile is ready.", [
      { text: "Later", style: "cancel" },
      { text: "Restart now", onPress: () => Updates.reloadAsync() },
    ]);
  } catch (e) {
    // no internet or server is down, try again next open
  }
}
