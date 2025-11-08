import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TouchableOpacity, Text, View, LogBox } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Import context
import { MainProvider, useMainContext } from "./MainContext";

// Import all your screens
import Login from "./screens/auth/Login";
import ForgotPassword from "./screens/auth/ForgotPassword";
import Register from "./screens/auth/Register";
import Home from "./screens/home/Home";
import Settings from "./screens/Settings";
import Profile from "./screens/profile/Profile";
import EditFirstName from "./screens/profile/EditFirstName";
import EditLastName from "./screens/profile/EditLastName";
import EditEmail from "./screens/profile/EditEmail";
import PhoneVerification from "./screens/auth/PhoneVerification";
import VerifyPhoneForPassword from "./screens/auth/VerifyPhoneForPassword";
import ResetPassword from "./screens/auth/ResetPassword";
import Notification from "./screens/Notification";
import TermsPolicies from "./screens/TermsPolicies";

import PlaceOrder from "./screens/PlaceOrder";
import WaitingForWorker from "./screens/WaitingForWorker";
import Chat from "./screens/Chat";
import Records from "./screens/Records";
import Workers from "./screens/Workers";
import Clients from "./screens/Clients";
import Favourites from "./screens/Favourites";
import Blocked from "./screens/Blocked";
import Service from "./screens/Service";
import ClientAccepted from "./screens/ClientAccepted";
import ProfileReviews from "./screens/ProfileReviews"

import CustomDrawer from "./components/CustomDrawer";

const Stack = createNativeStackNavigator();

// Enable all logs and error reporting
LogBox.ignoreAllLogs(false);
console.reportErrorsAsExceptions = true;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('🚨 ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 18, color: 'red', textAlign: 'center' }}>
            Something went wrong! Check console for details.
          </Text>
          <Text style={{ fontSize: 14, color: 'gray', marginTop: 10 }}>
            Error: {this.state.error?.message || 'Unknown error'}
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  const { isAuthorized } = useMainContext();
  console.log("✅ App.js mounted");

  return (
    <NavigationContainer>
      <CustomDrawer isLoggedIn={isAuthorized}>
        {(toggleDrawer) => (
          <Stack.Navigator
            // This is the GLOBAL setting for all screens (burger menu)
            screenOptions={{
              headerShown: true,
              headerTitleAlign: 'center',
              headerLeft: () => (
                <TouchableOpacity
                  onPress={toggleDrawer}
                  style={{ marginLeft: 10 }}
                >
                  <Ionicons name="menu" size={24} color="#000" />
                </TouchableOpacity>
              ),
            }}
          >
            {/* Your other screens remain unchanged */}
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="Settings" component={Settings} />
            <Stack.Screen name="Profile" options={{ headerTitle: "Personal Information" }} component={Profile} />
            <Stack.Screen name="EditFirstName" component={EditFirstName} options={{ presentation: "transparentModal", headerShown: false, animation: 'fade', animationDuration: 200 }} />
            <Stack.Screen name="EditLastName" component={EditLastName} options={{ presentation: "transparentModal", headerShown: false, animation: 'fade', animationDuration: 200 }} />
            <Stack.Screen name="VerifyPhoneForPassword" component={VerifyPhoneForPassword} options={{ headerShown: false }} />
            <Stack.Screen name="ResetPassword" component={ResetPassword} options={{ headerTitle: "Reset Password" }} />
            <Stack.Screen name="PlaceOrder" component={PlaceOrder} options={{ headerTitle: "Place Order" }} />
            <Stack.Screen name="Service" component={Service} options={{ headerTitle: "My Service" }} />
            <Stack.Screen name="Records" component={Records} />
            <Stack.Screen name="Workers" component={Workers} options={{ headerTitle: "Workers" }} />
            <Stack.Screen name="WaitingForWorker" component={WaitingForWorker}/>
            <Stack.Screen name="Chat" component={Chat} options={{ headerShown: false }} />
            <Stack.Screen name="ProfileReviews" component={ProfileReviews} options={{ headerShown: false }} />
           
            {/* --- MODIFIED SCREENS --- */}

            <Stack.Screen
                name="Login"
                component={Login}
                options={({ navigation }) => ({
                  headerTitle: "Login", // Set the header title for the Login screen
                  headerLeft: () => (
                    <TouchableOpacity
                      onPress={() => navigation.goBack()}
                      style={{ marginLeft: 10 }}
                    >
                      <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                  ),
                })}
              />

              <Stack.Screen
              name="ForgotPassword"
              component={ForgotPassword}
              options={({ navigation }) => ({
                headerTitle: "", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

              <Stack.Screen
              name="ClientAccepted"
              component={ClientAccepted}
              options={({ navigation }) => ({
                headerTitle: "Client", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />


              <Stack.Screen
              name="EditEmail"
              component={EditEmail}
              options={({ navigation }) => ({
                headerTitle: "Change Email", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

              <Stack.Screen
              name="PhoneVerification"
              component={PhoneVerification}
              options={({ navigation }) => ({
                headerTitle: "Change your phone number", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />


              <Stack.Screen
              name="Clients"
              component={Clients}
              options={({ navigation }) => ({
                headerTitle: "Clients", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

            <Stack.Screen
              name="TermsPolicies"
              component={TermsPolicies}
              options={({ navigation }) => ({
                headerTitle: "Terms & Policies", // Add this line
                headerLeft: () => (
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />


            <Stack.Screen 
              name="Notification" 
              component={Notification} 
              // 👇 Add options here to override the global setting
              options={({ navigation }) => ({
                headerLeft: () => (
                  <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

            <Stack.Screen 
              name="Favourites" 
              component={Favourites} 
              // 👇 Add options here to override the global setting
              options={({ navigation }) => ({
                headerLeft: () => (
                  <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

            <Stack.Screen 
              name="Blocked" 
              component={Blocked} 
              // 👇 Add options here to override the global setting
              options={({ navigation }) => ({
                headerLeft: () => (
                  <TouchableOpacity 
                    onPress={() => navigation.goBack()} 
                    style={{ marginLeft: 10 }}
                  >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                  </TouchableOpacity>
                ),
              })}
            />

          </Stack.Navigator>
        )}
      </CustomDrawer>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <MainProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </MainProvider>
  );
}
