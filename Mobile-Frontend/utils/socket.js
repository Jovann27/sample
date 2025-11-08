import { io } from "socket.io-client";
import AsyncStorage from '@react-native-async-storage/async-storage';

let socket = null;
let pendingListeners = [];
let initializing = false;

// Internal: register any pending listeners once socket is ready
const registerPending = () => {
  if (!socket) return;
  pendingListeners.forEach(({ event, handler }) => {
    socket.on(event, handler);
  });
  pendingListeners = [];
};

// Initialize socket only if token exists
const initializeSocket = async () => {
  if (socket || initializing) return socket;
  initializing = true;
  try {
    const token = await AsyncStorage.getItem('authToken');

    if (!token) {
      initializing = false;
      return null;
    }

    // For mobile development, use the computer's IP address instead of localhost
    // Backend server runs on port 4000, not 8081 (which is Metro)
    const serverUrl = __DEV__
      ? "http://192.168.1.13:4000" // Your computer's IP where backend server runs
      : "http://localhost:4000"; // For production

    socket = io(serverUrl, {
      withCredentials: true,
      auth: {
        token: token
      },
      transports: ['polling', 'websocket'], // Try polling first for Expo Go compatibility
      timeout: 20000, // Increase timeout
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Handle connection errors
    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      // If authentication fails, disconnect
      if (error && error.message === "Authentication error") {
        socket.disconnect();
      }
    });

    // Handle connection success
    socket.on("connect", () => {
      console.log("Socket connected successfully");
      registerPending();
    });

    initializing = false;
    return socket;
  } catch (error) {
    console.error('Error initializing socket:', error);
    initializing = false;
    return null;
  }
};

// Kick off initialization but don't block consumers
initializeSocket();

// Public API helpers
export const on = (event, handler) => {
  if (socket) {
    socket.on(event, handler);
  } else {
    // queue listener until socket connects
    pendingListeners.push({ event, handler });
    // ensure initialization has started
    initializeSocket().catch(err => console.error(err));
  }
};

export const off = (event, handler) => {
  if (socket) {
    // If handler is provided, remove specific listener, otherwise remove all listeners for event
    if (handler) socket.off(event, handler);
    else socket.off(event);
  } else {
    // remove from pending listeners if present; if handler not provided remove all for event
    if (handler) pendingListeners = pendingListeners.filter(l => !(l.event === event && l.handler === handler));
    else pendingListeners = pendingListeners.filter(l => l.event !== event);
  }
};

export const emit = (event, data) => {
  if (socket) {
    socket.emit(event, data);
  } else {
    console.warn('Socket not initialized yet. Emit ignored for', event);
  }
};

// Update token when user logs in/out
export const updateSocketToken = async (token) => {
  if (socket) {
    try { socket.disconnect(); } catch (e) { /* ignore */ }
    socket = null;
  }

  if (token) {
    await AsyncStorage.setItem('authToken', token);
    await initializeSocket();
  } else {
    await AsyncStorage.removeItem('authToken');
    socket = null;
  }
};

// Clear socket when user logs out
export const clearSocket = () => {
  if (socket) {
    try { socket.disconnect(); } catch (e) { /* ignore */ }
    socket = null;
  }
  pendingListeners = [];
};

export const getSocket = () => socket;

export default {
  on,
  off,
  emit,
  getSocket,
  updateSocketToken,
  clearSocket
};
