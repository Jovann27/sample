import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import apiClient from "../../api";

export default function OrderDetails({ route, navigation }) {
  const { id, type } = route.params; // id can be booking id or serviceRequest id, type is 'booking' or 'serviceRequest'
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrderDetails();
  }, [id, type]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      let response;

      if (type === 'booking') {
        response = await apiClient.get(`/user/booking/${id}`);
        const booking = response.data.booking;

        // Normalize booking data to match expected order structure
        const normalizedOrder = {
          id: booking._id,
          worker: booking.provider ? `${booking.provider.firstName} ${booking.provider.lastName}` : 'Unknown Provider',
          type: booking.serviceRequest?.typeOfWork || 'Service',
          status: booking.status === 'Complete' ? 'Completed' : booking.status,
          date: new Date(booking.serviceRequest?.time || booking.createdAt).toLocaleDateString(),
          address: booking.serviceRequest?.address || 'N/A',
          price: `₱${booking.serviceRequest?.budget || 0}`,
          phone: booking.serviceRequest?.phone || booking.requester?.phone || 'N/A',
          requester: booking.requester,
          provider: booking.provider,
          serviceRequest: booking.serviceRequest,
          createdAt: booking.createdAt,
          updatedAt: booking.updatedAt
        };
        setOrder(normalizedOrder);
      } else if (type === 'serviceRequest') {
        response = await apiClient.get(`/user/service-request/${id}`);
        const serviceRequest = response.data.serviceRequest;

        // Normalize service request data
        const normalizedOrder = {
          id: serviceRequest._id,
          worker: serviceRequest.serviceProvider ? `${serviceRequest.serviceProvider.firstName} ${serviceRequest.serviceProvider.lastName}` : 'Not assigned',
          type: serviceRequest.typeOfWork,
          status: serviceRequest.status === 'Complete' ? 'Completed' : serviceRequest.status,
          date: new Date(serviceRequest.time).toLocaleDateString(),
          address: serviceRequest.address,
          price: `₱${serviceRequest.budget || 0}`,
          phone: serviceRequest.phone,
          requester: serviceRequest.requester,
          provider: serviceRequest.serviceProvider,
          serviceRequest: serviceRequest,
          createdAt: serviceRequest.createdAt,
          updatedAt: serviceRequest.updatedAt
        };
        setOrder(normalizedOrder);
      }
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError(err.message || 'Failed to load order details');
      Alert.alert('Error', 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceAgain = () => {
    if (order?.serviceRequest) {
      navigation.navigate("PlaceOrder", { previousOrder: order.serviceRequest });
    }
  };

  const handleTrackWorker = () => {
    navigation.navigate("WaitingForWorker", { order });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "#4CAF50";
      case "Cancelled":
        return "#E53935";
      case "Working":
        return "#FFC107";
      default:
        return "#2196F3";
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#ce4da3ff" />
        <Text style={{ marginTop: 10, color: '#666' }}>Loading order details...</Text>
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#E53935', textAlign: 'center' }}>
          {error || 'Order not found'}
        </Text>
        <TouchableOpacity
          style={styles.reorderBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.reorderText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Worker Info */}
      <View style={styles.workerBox}>
        <View style={styles.workerRow}>
          <Ionicons name="person-circle-outline" size={70} color="#999" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.workerName}>{order.worker}</Text>
            <Text style={styles.workerType}>{order.type}</Text>
            <Text
              style={[
                styles.status,
                { color: getStatusColor(order.status) },
              ]}
            >
              Status: {order.status}
            </Text>
          </View>
        </View>
      </View>

      {/* Order Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Details</Text>
        <Text style={styles.info}>Date: {order.date}</Text>
        <Text style={styles.info}>Address: {order.address}</Text>
        <Text style={styles.info}>Phone: {order.phone}</Text>
      </View>

      {/* Conditional Sections */}
      {order.status === "Working" && (
        <>
          <View style={styles.section}>
            <Text style={styles.subTitle}>Worker Progress</Text>
            <TouchableOpacity style={styles.trackBtn} onPress={handleTrackWorker}>
              <Ionicons name="navigate-outline" size={18} color="#fff" />
              <Text style={styles.trackText}>Track Worker</Text>
            </TouchableOpacity>
          </View>

          {/* Additional Info for Working Orders */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Info</Text>
            <Text style={styles.info}>Order ID: {order.id}</Text>
            <Text style={styles.info}>Contact: {order.phone}</Text>
          </View>
        </>
      )}

      {order.status === "Cancelled" && (
        <View style={styles.section}>
          <Text style={styles.subTitle}>Cancellation Info</Text>
          <Text style={styles.info}>Reason: Service cancelled</Text>
          <Text style={styles.info}>Refund: Processed</Text>
        </View>
      )}

      {order.status === "Completed" && (
        <>
          {/* Proof of Work */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Proof of Work</Text>
            <TouchableOpacity style={styles.proofBox}>
              <Ionicons name="image-outline" size={22} color="#555" />
              <Text style={styles.proofText}>View Proof</Text>
            </TouchableOpacity>
          </View>

          {/* Additional Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Info</Text>
            <Text style={styles.info}>Order ID: {order.id}</Text>
            <Text style={styles.info}>Contact: {order.phone}</Text>
          </View>

          {/* Payment Info */}
          <View style={styles.priceRow}>
            <Text style={styles.paidText}>Paid in Cash</Text>
            <Text style={styles.amount}>{order.price}</Text>
          </View>

          {/* Place Order Again Button */}
          <TouchableOpacity style={styles.reorderBtn} onPress={handlePlaceAgain}>
            <Text style={styles.reorderText}>Place Order Again</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F5F5", padding: 16 },
  workerBox: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  workerRow: { flexDirection: "row", alignItems: "center" },
  workerName: { fontSize: 16, fontWeight: "600", color: "#222" },
  workerType: { fontSize: 13, color: "#777", marginTop: 3 },
  status: { fontSize: 13, marginTop: 4, fontWeight: "600" },
  section: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 12, elevation: 1.5 },
  sectionTitle: { fontWeight: "700", fontSize: 15, marginBottom: 8, color: "#222" },
  subTitle: { fontWeight: "600", fontSize: 14, marginBottom: 6, color: "#222" },
  info: { fontSize: 13, color: "#555", marginBottom: 3 },
  trackBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#ce4da3ff", padding: 10, borderRadius: 8, marginTop: 6 },
  trackText: { fontSize: 13, color: "#fff", marginLeft: 6 },
  priceRow: { backgroundColor: "#fff", flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: 12, marginTop: 10, elevation: 1.5 },
  paidText: { fontSize: 14, fontWeight: "600", color: "#333" },
  amount: { fontSize: 15, fontWeight: "700", color: "#222" },
  proofBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#f3f3f3", padding: 10, borderRadius: 8 },
  proofText: { fontSize: 13, marginLeft: 8, color: "#555" },
  reorderBtn: { backgroundColor: "#ce4da3ff", paddingVertical: 14, borderRadius: 10, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 4, elevation: 3, marginBottom: 12, marginTop: 12, },
  reorderText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
