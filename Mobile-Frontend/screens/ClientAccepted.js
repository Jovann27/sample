import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function ClientAccepted({ route, navigation }) {
  const { client } = route.params || {};
  const [worker, setWorker] = useState(null);

  useEffect(() => {
    const loadWorker = async () => {
      const storedUser = await AsyncStorage.getItem("userData");
      if (storedUser) setWorker(JSON.parse(storedUser));
    };
    loadWorker();
  }, []);

  // Cancel confirmation
  const handleCancel = () => {
    Alert.alert(
      "Cancel Confirmation",
      "Are you sure you want to cancel this accepted client?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          onPress: () => navigation.goBack(),
          style: "destructive",
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Worker Info */}
      <View style={styles.section}>
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <Image
              source={
                worker?.photo
                  ? { uri: worker.photo }
                  : require("../assets/default-profile.png")
              }
              style={styles.avatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{worker?.name || "Darlene Faith"}</Text>
              <Text style={styles.info}>
                <Ionicons name="mail-outline" size={14} color="#c20884" />{" "}
                {worker?.email || "darlene@gmail.com"}
              </Text>
              <Text style={styles.info}>
                <Ionicons name="call-outline" size={14} color="#c20884" />{" "}
                {worker?.phone || "09123456789"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Client Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Client Details</Text>
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <Image
              source={
                client?.photo
                  ? { uri: client.photo }
                  : require("../assets/default-profile.png")
              }
              style={styles.avatar}
            />
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.name}>{client?.name || "Jeremy Albuera"}</Text>
              <Text style={styles.info}>
                <Ionicons name="mail-outline" size={14} color="#c20884" />{" "}
                {client?.email || "albuera@gmail.com"}
              </Text>
              <Text style={styles.info}>
                <Ionicons name="call-outline" size={14} color="#c20884" />{" "}
                {client?.phone || "09123456789"}
              </Text>
            </View>

            {/* Chat & Call Buttons */}
            <TouchableOpacity
              onPress={() => {
                const phoneNumber = client?.phone || "09123456789";
                Linking.openURL(`tel:${phoneNumber}`);
              }}
              style={styles.circleButton}
            >
              <Ionicons name="call-outline" size={24} color="#c20884" />
            </TouchableOpacity>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                onPress={() => navigation.navigate("WorkerChat", { client })}
                style={styles.circleButton}
              >
                <Ionicons name="chatbox-ellipses-outline" size={24} color="#c20884" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Service Info */}
          <Detail icon="briefcase-outline" label="Service Needed" value={client?.service || "Yapperist"} />
          <Detail icon="cash-outline" label="Budget" value={`₱${client?.budget || "300"}`} />
          <Detail icon="calendar-outline" label="Date Required" value={client?.date || "10-18-2025"} />
          <Detail icon="time-outline" label="Preferred Time" value={client?.time || "9:00AM - 12:00PM"} />
          <Detail icon="location-outline" label="Location" value={client?.location || "Barangay 1, City"} />

          <View style={styles.divider} />

          {/* Cost & Match */}
          <Detail icon="trending-up-outline" label="Estimated Cost" value="₱350" />
          <Detail icon="cash-outline" label="Match Rate" value={`₱${worker?.matchRate || "300"}`} />

          {/* Note */}
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>Note</Text>
            <Text style={styles.noteText}>
              {client?.note || "Please arrive 10 minutes early and bring your tools."}
            </Text>
          </View>
        </View>
      </View>

      {/* Cancel Button */}
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const Detail = ({ label, value, icon }) => (
  <View style={styles.detailRow}>
    <Ionicons name={icon} size={18} color="#c20884" style={{ marginRight: 10 }} />
    <Text style={styles.detailLabel}>{label}:</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f8", paddingHorizontal: 16, paddingTop: 12 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#222", marginBottom: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  profileRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#eee", marginRight: 12 },
  name: { fontSize: 17, fontWeight: "700", color: "#333" },
  info: { fontSize: 14, color: "#555", marginTop: 3 },
  actionButtons: { flexDirection: "row", alignItems: "center", gap: 12 },
  circleButton: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 12 },
  detailRow: { flexDirection: "row", alignItems: "center", marginBottom: 8, flexWrap: "wrap" },
  detailLabel: { fontSize: 14, fontWeight: "600", color: "#444", width: 150 },
  detailValue: { fontSize: 14, color: "#333", flexShrink: 1 },
  noteBox: { backgroundColor: "#fdf0f7", borderRadius: 12, padding: 12, marginTop: 12 },
  noteLabel: { fontSize: 14, fontWeight: "700", color: "#c20884", marginBottom: 4 },
  noteText: { fontSize: 14, color: "#333", lineHeight: 20 },
  cancelButton: {
    marginTop: 12,
    marginBottom: 20,
    backgroundColor: "#c20884",
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: "center",
  },
  cancelText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});
