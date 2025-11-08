import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT: Use your computer's real IP address here
const API_BASE_URL = 'http://192.168.1.13:4000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration and other errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('authToken');
      // You might want to navigate to login screen here
    }

    // Enhanced error handling
    const errorMessage = error.response?.data?.message ||
                        error.message ||
                        'An unexpected error occurred';

    const enhancedError = {
      ...error,
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data
    };

    return Promise.reject(enhancedError);
  }
);

// User Authentication APIs
export const userAPI = {
  register: (userData) => apiClient.post('/user/register', userData),
  login: (credentials) => apiClient.post('/user/login', credentials),
  logout: () => apiClient.get('/user/logout'),
  getProfile: () => apiClient.get('/user/me'),
  updateProfile: (profileData) => apiClient.put('/user/update-profile', profileData),
};

// Notification APIs
export const notificationAPI = {
  getNotifications: () => apiClient.get('/user/notifications'),
  markAsRead: (id) => apiClient.put(`/user/notifications/${id}/read`),
  markAllAsRead: () => apiClient.put('/user/notifications/mark-all-read'),
  getUnreadCount: () => apiClient.get('/user/notifications/unread-count'),
};

// Dashboard APIs
export const dashboardAPI = {
  getStats: () => apiClient.get('/user/dashboard/stats'),
  getRecentActivity: () => apiClient.get('/user/dashboard/recent-activity'),
};

// Booking APIs
export const bookingAPI = {
  getBookings: () => apiClient.get('/user/bookings'),
  updateStatus: (id, status) => apiClient.put(`/user/booking/${id}/status`, { status }),
  leaveReview: (reviewData) => apiClient.post('/user/review', reviewData),
};

// Service Request APIs
export const serviceRequestAPI = {
  getServiceRequests: () => apiClient.get('/user/service-requests'),
  postServiceRequest: (requestData) => apiClient.post('/user/post-service-request', requestData),
  getUserServiceRequests: () => apiClient.get('/user/user-service-requests'),
  cancelServiceRequest: (id) => apiClient.delete(`/user/service-request/${id}/cancel`),
  updateServiceRequest: (id, updateData) => apiClient.put(`/user/service-request/${id}/update`, updateData),
  acceptServiceRequest: (id) => apiClient.post(`/user/service-request/${id}/accept`),
};

// Service Profile APIs
export const serviceProfileAPI = {
  getServiceProfile: () => apiClient.get('/user/service-profile'),
  updateServiceProfile: (profileData) => apiClient.post('/user/service-profile', profileData),
  updateServiceStatus: (statusData) => apiClient.put('/user/service-status', statusData),
};

// Matching APIs
export const matchingAPI = {
  getMatchingRequests: () => apiClient.get('/user/matching-requests'),
};

// User Services APIs
export const userServicesAPI = {
  getUserServices: () => apiClient.get('/user/services'),
};

// Service Providers APIs
export const serviceProvidersAPI = {
  getServiceProviders: () => apiClient.get('/user/service-providers'),
};

// Chat APIs
export const chatAPI = {
  getChatHistory: () => apiClient.get('/user/chat-history'),
  getChatList: () => apiClient.get('/user/chat-list'),
  sendMessage: (messageData) => apiClient.post('/user/send-message', messageData),
  markMessagesAsSeen: (appointmentId) => apiClient.put(`/user/chat/${appointmentId}/mark-seen`),
};

// Settings/Reports APIs
export const settingsAPI = {
  getTotalsReport: () => apiClient.get('/settings/totals'),
  getDemographicsReport: () => apiClient.get('/settings/demographics'),
  getSkillsReport: () => apiClient.get('/settings/skills'),
  getJobFair: () => apiClient.get('/settings/jobfair'),
  getSkilledUsers: () => apiClient.get('/settings/skilled-users'),
  getAllRequests: () => apiClient.get('/settings/service-requests'),
  acceptServiceRequest: (id) => apiClient.put(`/settings/service-requests/${id}/accept`),
  ignoreServiceRequest: (id) => apiClient.put(`/settings/service-requests/${id}/ignore`),
  completeServiceRequest: (id) => apiClient.put(`/settings/service-requests/${id}/complete`),
  getMyAcceptedRequests: () => apiClient.get('/settings/my-accepted-requests'),
  getMyIncomingRequests: () => apiClient.get('/settings/my-incoming-requests'),
};

// Help APIs
export const helpAPI = {
  getHelpTopics: () => apiClient.get('/help/help'),
  createHelpTopic: (topicData) => apiClient.post('/help/create-help-topics', topicData),
  deleteHelpTopic: (id) => apiClient.delete(`/help/delete-help-topics/${id}`),
};

// Contact APIs
export const contactAPI = {
  sendMessage: (messageData) => apiClient.post('/contact', messageData),
};

export default apiClient;
