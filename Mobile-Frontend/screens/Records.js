import React, { useState, useEffect } from "react";
import {View,Text,StyleSheet,TextInput,TouchableOpacity,FlatList,Image,Animated, Alert} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMainContext } from "../MainContext";
import apiClient from "../api";
import socket from "../utils/socket";
import MobileMyRequests from "./MobileMyRequests";
import MobileAvailableRequests from "./MobileAvailableRequests";
import MobileWorkRecords from "./MobileWorkRecords";

const RecordsScreen = () => {
  const { user, isUserVerified } = useMainContext();
  const [records, setRecords] = useState([]);
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterServiceType, setFilterServiceType] = useState("All");
  const [filterBudgetRange, setFilterBudgetRange] = useState({ min: "", max: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState("my-requests");

  const fetchWorkRecords = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get("/user/bookings");
      console.log("Fetched work records:", data.bookings);
      setRecords(data.bookings || []);
    } catch (err) {
      console.error("Error fetching records:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentRequests = async () => {
    try {
      const { data } = await apiClient.get("/user/service-requests", { withCredentials: true });
      console.log("Fetched current requests:", data.requests);
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Error fetching requests:", err);
      setError(err.message);
    }
  };

  const fetchMyRequests = async () => {
    try {
      const { data } = await apiClient.get("/user/user-service-requests", { withCredentials: true });
      console.log("Fetched my requests:", data.requests);
      setMyRequests(data.requests || []);
    } catch (err) {
      console.error("Error fetching my requests:", err);
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchWorkRecords();
    fetchCurrentRequests();
    fetchMyRequests();

    // Listen for real-time updates
    socket.on("service-request-updated", (data) => {
      console.log("Service request updated:", data);
      fetchCurrentRequests();
      fetchMyRequests();
    });

    socket.on("booking-updated", (data) => {
      console.log("Booking updated:", data);
      fetchWorkRecords();
    });

    return () => {
      socket.off("service-request-updated");
      socket.off("booking-updated");
    };
  }, []);

  // Get unique service types for filter dropdown
  const getServiceTypes = () => {
    const allRequests = [...requests, ...myRequests, ...records.map(r => r.serviceRequest).filter(Boolean)];
    const serviceTypes = [...new Set(allRequests.map(req => req?.typeOfWork).filter(Boolean))];
    return serviceTypes.sort();
  };

  const filteredRecords = records.filter((record) => {
    // Validate record structure - skip records without serviceRequest as they can't display properly
    if (!record) {
      console.warn("Null record found");
      return false;
    }

    if (!record.serviceRequest) {
      console.log("Skipping record without serviceRequest:", record._id, "Status:", record.status);
      return false;
    }

    // Only show records where current user is the service provider, not the requester
    const isServiceProvider = record.acceptedBy?._id === user._id || record.acceptedById === user._id;
    if (!isServiceProvider) {
      console.log("Skipping record where user is not service provider:", record._id, "AcceptedBy:", record.acceptedBy?._id, "Current user:", user._id);
      return false;
    }

    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = record.serviceRequest?.typeOfWork?.toLowerCase().includes(searchLower) ||
                          record.requester?.firstName?.toLowerCase().includes(searchLower) ||
                          record.requester?.lastName?.toLowerCase().includes(searchLower) ||
                          record.serviceRequest?.budget?.toString().includes(searchTerm) ||
                          record.serviceRequest?.address?.toLowerCase().includes(searchLower) ||
                          record.serviceRequest?.time?.toLowerCase().includes(searchLower);
    const normalizedStatus = record.status === "Waiting" ? "Available" : record.status === "Completed" ? "Complete" : record.status;
    const matchesStatus = filterStatus === "All" || normalizedStatus === filterStatus;
    const matchesServiceType = filterServiceType === "All" || record.serviceRequest?.typeOfWork === filterServiceType;
    const matchesBudget = (!filterBudgetRange.min || record.serviceRequest?.budget >= parseFloat(filterBudgetRange.min)) &&
                         (!filterBudgetRange.max || record.serviceRequest?.budget <= parseFloat(filterBudgetRange.max));

    const result = matchesSearch && matchesStatus && matchesServiceType && matchesBudget;
    if (result) {
      console.log("Work record passed all filters:", record._id, "Status:", record.status, "Service:", record.serviceRequest?.typeOfWork);
    }
    return result;
  });

  const filteredRequests = requests.filter((request) => {
    // Validate request structure
    if (!request) {
      console.warn("Invalid request structure:", request);
      return false;
    }

    // Only show requests that are available (status: "Available", "Waiting", "Open")
    const isAvailableRequest = request.status === "Available" || request.status === "Waiting" || request.status === "Open";
    if (!isAvailableRequest) return false;

    // Exclude current user's own requests
    const isNotOwnRequest = request.requester?._id !== user._id && request.requesterId !== user._id;
    if (!isNotOwnRequest) {
      console.log("Excluding own request:", request._id, "Requester:", request.requester?._id, "Current user:", user._id);
      return false;
    }

    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = request.typeOfWork?.toLowerCase().includes(searchLower) ||
                          request.requester?.firstName?.toLowerCase().includes(searchLower) ||
                          request.requester?.lastName?.toLowerCase().includes(searchLower) ||
                          request.name?.toLowerCase().includes(searchLower) ||
                          request.budget?.toString().includes(searchTerm) ||
                          request.address?.toLowerCase().includes(searchLower) ||
                          request.phone?.toLowerCase().includes(searchLower) ||
                          request.notes?.toLowerCase().includes(searchLower);
    const normalizedStatus = request.status === "Waiting" ? "Available" : request.status === "Completed" ? "Complete" : request.status;
    const matchesStatus = filterStatus === "All" || normalizedStatus === filterStatus;
    const matchesServiceType = filterServiceType === "All" || request.typeOfWork === filterServiceType;
    const matchesBudget = (!filterBudgetRange.min || request.budget >= parseFloat(filterBudgetRange.min)) &&
                         (!filterBudgetRange.max || request.budget <= parseFloat(filterBudgetRange.max));

    const result = isAvailableRequest && isNotOwnRequest && matchesSearch && matchesStatus && matchesServiceType && matchesBudget;
    if (result) {
      console.log("Request passed filter:", request._id, "Status:", request.status, "Not own request:", isNotOwnRequest);
    }
    return result;
  });

  const filteredMyRequests = myRequests.filter((request) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = request.typeOfWork?.toLowerCase().includes(searchLower) ||
                          request.name?.toLowerCase().includes(searchLower) ||
                          request.budget?.toString().includes(searchTerm) ||
                          request.address?.toLowerCase().includes(searchLower) ||
                          request.phone?.toLowerCase().includes(searchLower) ||
                          request.notes?.toLowerCase().includes(searchLower);
    const normalizedStatus = request.status === "Waiting" ? "Available" : request.status === "Completed" ? "Complete" : request.status;
    const matchesStatus = filterStatus === "All" || normalizedStatus === filterStatus;
    const matchesServiceType = filterServiceType === "All" || request.typeOfWork === filterServiceType;
    const matchesBudget = (!filterBudgetRange.min || request.budget >= parseFloat(filterBudgetRange.min)) &&
                         (!filterBudgetRange.max || request.budget <= parseFloat(filterBudgetRange.max));
    return matchesSearch && matchesStatus && matchesServiceType && matchesBudget;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "Available":
      case "Waiting":
      case "Open":
        return "#FFC107";
      case "Working":
        return "#2196F3";
      case "Complete":
      case "Completed":
        return "#4CAF50";
      case "Cancelled":
        return "#E53935";
      default:
        return "#2196F3";
    }
  };

  // Popup handlers
  const handleRequestClick = (request) => {
    // Navigate to OrderDetails screen with id and type
    if (request.serviceRequest) {
      // This is a booking record
      navigation.navigate("OrderDetails", { id: request._id, type: "booking" });
    } else {
      // This is a service request
      navigation.navigate("OrderDetails", { id: request._id, type: "serviceRequest" });
    }
  };



  const handleCancelRequest = async (request) => {
    Alert.alert(
      "Cancel Request",
      "Are you sure you want to cancel this request?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: async () => {
            try {
              console.log("Cancelling request:", request._id);
              const response = await apiClient.delete(`/user/service-request/${request._id}/cancel`);
              console.log("Cancel request response:", response.data);

              if (response.data.success) {
                Alert.alert("Success", "Request cancelled successfully!");
                console.log("Request cancelled, refreshing data...");
                // Refresh all data to ensure UI reflects database changes
                await Promise.all([
                  fetchMyRequests(),
                  fetchCurrentRequests(),
                  fetchWorkRecords()
                ]);
                console.log("Data refreshed after cancellation");
              } else {
                console.error("Cancel request failed:", response.data);
                Alert.alert("Error", "Failed to cancel request. Please try again.");
              }
            } catch (err) {
              console.error("Error cancelling request:", err);
              Alert.alert("Error", "Failed to cancel request. Please try again.");
            }
          }
        }
      ]
    );
  };

  const handleAcceptRequest = async (request) => {
    // Check if user is verified
    if (!isUserVerified) {
      Alert.alert(
        "Verification Required",
        "You must be verified to accept service requests. Please complete your verification process.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      const response = await apiClient.post(`/user/service-request/${request._id}/accept`);
      if (response.data.success) {
        Alert.alert("Success", "Request accepted successfully!");
        fetchCurrentRequests();
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to accept request. Please try again.");
    }
  };

  const handleDeclineRequest = (request) => {
    Alert.alert("Decline", "Request declined.");
  };



  const handleDeleteRequest = (request) => {
    if (myRequests.find(r => r._id === request._id)) {
      handleCancelRequest(request);
    } else {
      handleDeclineRequest(request);
    }
  };

  if (loading) return (
    <View style={styles.container}>
      <Text style={styles.loadingText}>Loading records...</Text>
    </View>
  );
  if (error) return (
    <View style={styles.container}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>Records & Requests</Text>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by service, client, budget, address, phone..."
          placeholderTextColor="#999"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="filter" size={18} color="#888" />
        </TouchableOpacity>
      </View>

      {/* Advanced Filters */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Status:</Text>
              <View style={styles.pickerContainer}>
                <TextInput
                  style={styles.filterInput}
                  placeholder="All"
                  value={filterStatus}
                  onChangeText={setFilterStatus}
                />
              </View>
            </View>

            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Service Type:</Text>
              <View style={styles.pickerContainer}>
                <TextInput
                  style={styles.filterInput}
                  placeholder="All"
                  value={filterServiceType}
                  onChangeText={setFilterServiceType}
                />
              </View>
            </View>
          </View>

          <View style={styles.filterRow}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Min Budget (₱):</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="0"
                value={filterBudgetRange.min}
                onChangeText={(value) => setFilterBudgetRange(prev => ({ ...prev, min: value }))}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Max Budget (₱):</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="No limit"
                value={filterBudgetRange.max}
                onChangeText={(value) => setFilterBudgetRange(prev => ({ ...prev, max: value }))}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.clearFiltersButton}
            onPress={() => {
              setFilterStatus("All");
              setFilterServiceType("All");
              setFilterBudgetRange({ min: "", max: "" });
              setSearchTerm("");
            }}
          >
            <Text style={styles.clearFiltersText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "my-requests" && styles.activeTab]}
          onPress={() => setActiveTab("my-requests")}
        >
          <Text style={[styles.tabText, activeTab === "my-requests" && styles.activeTabText]}>
            My Request ({filteredMyRequests.length})
          </Text>
        </TouchableOpacity>
        {user.role === "Service Provider" && (
          <>
            <TouchableOpacity
              style={[styles.tab, activeTab === "available-requests" && styles.activeTab]}
              onPress={() => setActiveTab("available-requests")}
            >
              <Text style={[styles.tabText, activeTab === "available-requests" && styles.activeTabText]}>
                Available ({filteredRequests.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === "work-records" && styles.activeTab]}
              onPress={() => setActiveTab("work-records")}
            >
              <Text style={[styles.tabText, activeTab === "work-records" && styles.activeTabText]}>
                Work Records ({filteredRecords.length})
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Content */}
      {activeTab === "my-requests" && (
        <MobileMyRequests
          searchTerm={searchTerm}
          filterStatus={filterStatus}
          filterServiceType={filterServiceType}
          filterBudgetRange={filterBudgetRange}
          handleRequestClick={handleRequestClick}
          handleChatClick={handleChatClick}
          handleEditRequest={handleEditRequest}
          handleCancelRequest={handleCancelRequest}
          getStatusColor={getStatusColor}
        />
      )}
      {activeTab === "available-requests" && (
        <MobileAvailableRequests
          searchTerm={searchTerm}
          filterStatus={filterStatus}
          filterServiceType={filterServiceType}
          filterBudgetRange={filterBudgetRange}
          handleRequestClick={handleRequestClick}
          handleAcceptRequest={handleAcceptRequest}
          handleDeclineRequest={handleDeclineRequest}
          getStatusColor={getStatusColor}
        />
      )}
      {activeTab === "work-records" && (
        <MobileWorkRecords
          searchTerm={searchTerm}
          filterStatus={filterStatus}
          filterServiceType={filterServiceType}
          filterBudgetRange={filterBudgetRange}
          handleRequestClick={handleRequestClick}
          getStatusColor={getStatusColor}
        />
      )}
    </View>
  );
};

export default RecordsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F5F5",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  filterButton: {
    padding: 5,
  },
  filtersContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  filterGroup: {
    flex: 1,
    marginHorizontal: 5,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
  },
  filterInput: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  clearFiltersButton: {
    backgroundColor: "#ce4da3ff",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  clearFiltersText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: "#ce4da3ff",
  },
  tabText: {
    fontSize: 13,
    color: "#777",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#fff",
    fontWeight: "700",
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    borderLeftWidth: 4,
  },
  date: {
    fontSize: 12,
    color: "#777",
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  address: {
    fontSize: 12,
    color: "#555",
    marginLeft: 5,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  worker: {
    fontSize: 13,
    fontWeight: "600",
  },
  type: {
    fontSize: 13,
    color: "#555",
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    color: "#222",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  actionButton: {
    backgroundColor: "#ce4da3ff",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 2,
    alignItems: "center",
  },
  actionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  noResultContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noResultImage: {
    width: 100,
    height: 100,
    opacity: 0.5,
    marginBottom: 10,
  },
  noResultText: {
    color: "#888",
    fontSize: 15,
    fontWeight: "500",
  },
  loadingText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginTop: 50,
  },
  errorText: {
    textAlign: "center",
    fontSize: 16,
    color: "#E53935",
    marginTop: 50,
  },
});
