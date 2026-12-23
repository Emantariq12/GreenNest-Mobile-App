import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { plants } from "../data/greenNestData";
import { getReminders, saveReminders } from "../data/greenNestStorage";
import {
  ensureNotificationPermission,
  scheduleWateringNotification,
} from "../data/notifications";
import { COLORS } from "../theme";
import { formatDate, parseDateTime } from "../utils/dateTime";

const TIME_PRESETS = ["08:00 AM", "12:00 PM", "06:00 PM"];

export default function AddReminder() {
  const router = useRouter();
  const { user } = useAuth();
  const { plantId } = useLocalSearchParams<{ plantId?: string }>();
  const [selectedPlant, setSelectedPlant] = useState(plantId ? String(plantId) : "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [saving, setSaving] = useState(false);

  function setDayOffset(days: number) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDate(formatDate(d));
  }

  async function addReminder() {
    if (!user) return;
    const plant = plants.find((p) => p.id === selectedPlant);
    if (!plant || !date.trim() || !time.trim()) {
      Alert.alert("Missing Information", "Please select a plant and enter date and time.");
      return;
    }

    const when = parseDateTime(date, time);
    if (!when) {
      Alert.alert("Invalid date or time", "Use date like 15/12/2026 and time like 09:00 AM.");
      return;
    }
    if (when.getTime() <= Date.now()) {
      Alert.alert("Choose a future time", "The reminder time must be later than now.");
      return;
    }

    setSaving(true);
    try {
      const allowed = await ensureNotificationPermission();
      const notificationId = allowed ? await scheduleWateringNotification(plant.name, when) : null;

      const existing = await getReminders(user.id);
      await saveReminders(user.id, [
        ...existing,
        {
          id: Date.now().toString(),
          plantId: plant.id,
          date: date.trim(),
          time: time.trim(),
          timestamp: when.getTime(),
          notificationId,
        },
      ]);

      Alert.alert(
        "Reminder saved",
        notificationId
          ? "We'll notify you when it's time to water."
          : "Saved, but notifications are off, so you won't get an alert. Enable them in phone settings.",
        [{ text: "OK", onPress: () => router.dismissTo("/tabs/reminders") }]
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Create Reminder 💧</Text>
        <Text style={styles.label}>Select Plant</Text>

        {plants.map((plant) => (
          <TouchableOpacity
            key={plant.id}
            onPress={() => setSelectedPlant(plant.id)}
            style={[styles.option, selectedPlant === plant.id && styles.selected]}
          >
            <Text style={styles.optionText}>
              {selectedPlant === plant.id ? "✓ " : ""}
              {plant.name}
            </Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Watering Date</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quick} onPress={() => setDayOffset(0)}>
            <Text style={styles.quickText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quick} onPress={() => setDayOffset(1)}>
            <Text style={styles.quickText}>Tomorrow</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quick} onPress={() => setDayOffset(7)}>
            <Text style={styles.quickText}>In 1 week</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/YYYY e.g. 15/12/2026"
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
        />

        <Text style={styles.label}>Watering Time</Text>
        <View style={styles.quickRow}>
          {TIME_PRESETS.map((preset) => (
            <TouchableOpacity key={preset} style={styles.quick} onPress={() => setTime(preset)}>
              <Text style={styles.quickText}>{preset}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="e.g. 09:00 AM or 21:30"
          value={time}
          onChangeText={setTime}
          autoCapitalize="characters"
        />

        <TouchableOpacity
          style={[styles.button, saving && { opacity: 0.7 }]}
          onPress={addReminder}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{saving ? "Saving..." : "Save Reminder"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  heading: { fontSize: 24, fontWeight: "bold", color: COLORS.primary, marginBottom: 20 },
  label: { color: COLORS.text, fontWeight: "bold", marginTop: 15, marginBottom: 8 },
  option: {
    padding: 11,
    backgroundColor: COLORS.white,
    borderRadius: 9,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: "#E1E9E1",
  },
  selected: { borderColor: COLORS.primary, backgroundColor: "#E4F0E4" },
  optionText: { color: COLORS.primary },
  quickRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  quick: {
    backgroundColor: "#E8EFE8",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    marginRight: 8,
    marginBottom: 6,
  },
  quickText: { color: COLORS.primary, fontWeight: "600" },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#DCE6DC",
    borderRadius: 10,
    padding: 14,
    color: COLORS.text,
  },
  button: { backgroundColor: COLORS.primary, padding: 16, borderRadius: 12, marginTop: 25 },
  buttonText: { color: COLORS.white, fontWeight: "bold", textAlign: "center", fontSize: 16 },
});
