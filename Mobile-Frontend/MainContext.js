import { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { userAPI } from './api';

const MainContext = createContext();

export const MainProvider = ({ children }) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [tokenType, setTokenType] = useState(null);
  const [user, setUser] = useState(null);
  const [isUserVerified, setIsUserVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initialized = useRef(false);

  const fetchProfile = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const { data } = await userAPI.getProfile();

      if (data && data.success && data.user) {
        const userData = data.user;

        setUser(userData);
        setIsAuthorized(true);
        setTokenType("user");
        setIsUserVerified(userData.isVerified || false);

        // Store user data in AsyncStorage
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
        await AsyncStorage.setItem('isAuthorized', 'true');
        await AsyncStorage.setItem('tokenType', 'user');

        return userData;
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
      // Clear stored data on error
      await AsyncStorage.multiRemove(['userData', 'isAuthorized', 'tokenType', 'authToken']);
      setUser(null);
      setIsAuthorized(false);
      setTokenType(null);
      setIsUserVerified(false);
    } finally {
      setIsLoading(false);
      setAuthLoaded(true);
    }
  };

  const logout = async () => {
    try {
      await userAPI.logout();
    } catch (error) {
      console.warn('Logout request failed, clearing local data anyway.');
    }

    // Clear all stored data
    await AsyncStorage.multiRemove([
      'authToken',
      'userData',
      'isAuthorized',
      'tokenType',
      'userRole'
    ]);

    setUser(null);
    setIsAuthorized(false);
    setTokenType(null);
    setIsUserVerified(false);
  };

  const login = async (credentials) => {
    try {
      const response = await userAPI.login(credentials);

      if (response.data.success) {
        const { user: userData, token } = response.data;

        // Store token and user data
        if (token) await AsyncStorage.setItem('authToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
        await AsyncStorage.setItem('isAuthorized', 'true');
        await AsyncStorage.setItem('tokenType', 'user');
        await AsyncStorage.setItem('userRole', userData.role);

        // Update context state
        setUser(userData);
        setIsAuthorized(true);
        setTokenType('user');
        setIsUserVerified(userData.isVerified || false);

      return { success: true, user: userData, token };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.message || 'Login failed';
      return { success: false, message: errorMessage };
    }
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    console.log("🟢 [MainContext] Initializing auth...");

    const initializeAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('authToken');
        const storedUserData = await AsyncStorage.getItem('userData');
        const isAuth = await AsyncStorage.getItem('isAuthorized');
        const type = await AsyncStorage.getItem('tokenType');

        console.log("🔑 Stored token:", storedToken);
        console.log("👤 Raw userData:", storedUserData);
        console.log("✅ isAuth:", isAuth, "| tokenType:", type);

        let parsedUser = null;
        if (storedUserData) {
          try {
            parsedUser = JSON.parse(storedUserData);
          } catch (err) {
            console.error("🚨 JSON parse failed for userData:", err);
          }
        }

        if (storedToken && parsedUser && isAuth === 'true' && type === 'user') {
          setUser(parsedUser);
          setIsAuthorized(true);
          setTokenType('user');
          setIsUserVerified(parsedUser.isVerified || false);
          console.log("✅ Auth restored:", parsedUser.firstName || parsedUser.email);
        } else {
          console.log("⚪ No valid session found.");
        }
      } catch (error) {
        console.error("🚨 Auth initialization error:", error);
      } finally {
        setAuthLoaded(true);
        console.log("🏁 Auth load completed.");
      }
    };

    initializeAuth();
  }, []);


  return (
    <MainContext.Provider
      value={{
        isAuthorized,
        setIsAuthorized,
        authLoaded,
        tokenType,
        setTokenType,
        user,
        setUser,
        isUserVerified,
        setIsUserVerified,
        fetchProfile,
        logout,
        login,
        isLoading,
      }}
    >
      {children}
    </MainContext.Provider>
  );
};

export const useMainContext = () => useContext(MainContext);
