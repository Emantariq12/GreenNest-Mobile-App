import { Redirect, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme";

export default function Splash() {
  const router = useRouter();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (user) return <Redirect href="/tabs/home" />;

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🌱</Text>
      <Text style={styles.title}>GreenNest</Text>
      <Text style={styles.subtitle}>Grow Green, Live Clean</Text>
      <Text style={styles.description}>
        Your little guide to happy and healthy plants. Take care of your plants with love.
      </Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/login")}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Make Every Leaf Count 💚</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  logo: { fontSize: 85, marginBottom: 15 },
  title: { fontSize: 36, fontWeight: "bold", color: COLORS.primary },
  subtitle: { fontSize: 18, color: "#F0B940", marginTop: 8, fontWeight: "600" },
  description: {
    fontSize: 15,
    color: "#555555",
    textAlign: "center",
    lineHeight: 24,
    marginTop: 25,
    marginBottom: 45,
  },
  button: {
    backgroundColor: COLORS.primary,
    width: "100%",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: { color: COLORS.white, fontSize: 17, fontWeight: "bold" },
  footer: { position: "absolute", bottom: 35, color: COLORS.primary, fontSize: 13 },
});
