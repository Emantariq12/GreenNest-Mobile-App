import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import PlantImage from "../components/PlantImage";
import { plants } from "../data/greenNestData";
import { useFavourites } from "../hooks/use-favourites";
import { COLORS } from "../theme";

export default function PlantDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { toggle, isFavourite } = useFavourites();
  const plant = plants.find((item) => item.id === String(id));

  if (!plant) {
    return (
      <View style={styles.container}>
        <Text>Plant not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <PlantImage uri={plant.image} emoji={plant.emoji} height={260} radius={18} />
      <Text style={styles.name}>{plant.name}</Text>
      <Text style={styles.category}>{plant.category} Plant</Text>

      <Text style={styles.heading}>About this plant</Text>
      <Text style={styles.description}>{plant.description}</Text>

      <View style={styles.info}>
        <Text style={styles.infoText}>💧 Watering: {plant.water}</Text>
        <Text style={styles.infoText}>☀️ Light: {plant.light}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => toggle(plant.id)}>
        <Text style={[styles.buttonText, { color: COLORS.white }]}>
          {isFavourite(plant.id) ? "Remove from Favourites" : "Add to Favourites ❤️"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.reminder}
        onPress={() => router.push({ pathname: "/add-reminder", params: { plantId: plant.id } })}
      >
        <Text style={styles.buttonText}>Set Watering Reminder 💧</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  name: { fontSize: 27, fontWeight: "bold", color: COLORS.primary, marginTop: 18 },
  category: { color: "#718675", marginTop: 5 },
  heading: { fontSize: 20, fontWeight: "bold", color: COLORS.text, marginTop: 25, marginBottom: 10 },
  description: { fontSize: 16, lineHeight: 24, color: "#555555" },
  info: { backgroundColor: "#E9F1E8", padding: 16, borderRadius: 14, marginTop: 20 },
  infoText: { color: COLORS.primary, fontSize: 15, marginVertical: 6 },
  button: { backgroundColor: COLORS.primary, padding: 16, borderRadius: 12, marginTop: 22 },
  reminder: { backgroundColor: "#D5E8D5", padding: 16, borderRadius: 12, marginTop: 12 },
  buttonText: { color: COLORS.primary, textAlign: "center", fontWeight: "bold", fontSize: 16 },
});
