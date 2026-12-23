import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AuthProvider } from "../context/AuthContext";
import { initNotifications } from "../data/notifications";
import { COLORS } from "../theme";

export default function RootLayout() {
  useEffect(() => {
    initNotifications();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: "bold" },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Login" }} />
        <Stack.Screen name="signup" options={{ title: "Create Account" }} />
        <Stack.Screen name="tabs" options={{ headerShown: false }} />
        <Stack.Screen name="plant-details" options={{ title: "Plant Details" }} />
        <Stack.Screen name="add-reminder" options={{ title: "Add Reminder" }} />
      </Stack>
    </AuthProvider>
  );
}
