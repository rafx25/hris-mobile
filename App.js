import { useState } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "./src/theme";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import RequestsScreen from "./src/screens/RequestsScreen";
import RequestDetailScreen from "./src/screens/RequestDetailScreen";
import FileLeaveScreen from "./src/screens/FileLeaveScreen";
import ApprovalsScreen from "./src/screens/ApprovalsScreen";
import ApprovalDetailScreen from "./src/screens/ApprovalDetailScreen";

const Stack = createNativeStackNavigator();

// app colors for react navigation: screen background, header and borders
const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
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
  statusBarStyle: "dark",
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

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
