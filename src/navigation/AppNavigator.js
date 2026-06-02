import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme';
import { mockUser, mockRequests, mockNotifications } from '../mockData/data';

// Screens (will be created next)
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DeliveriesScreen from '../screens/DeliveriesScreen';
import EarningsScreen from '../screens/EarningsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import DeliveryWorkflowScreen from '../screens/DeliveryWorkflowScreen';
import LiveTrackingScreen from '../screens/LiveTrackingScreen';
import HistoryScreen from '../screens/HistoryScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import VehicleDetailsScreen from '../screens/VehicleDetailsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import RatingsScreen from '../screens/RatingsScreen';
import HelpSupportScreen from '../screens/HelpSupportScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import CODSettlementsScreen from '../screens/CODSettlementsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

import { AuthContext } from '../context/AuthContext';

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Deliveries') {
            iconName = focused ? 'cube' : 'cube-outline';
          } else if (route.name === 'Earnings') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Deliveries" component={DeliveriesScreen} />
      <Tab.Screen name="Earnings" component={EarningsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState({ 
    ...mockUser, 
    notifications: mockNotifications,
    pendingRequests: mockRequests 
  });

  useEffect(() => {
    // Apply Web Dark Mode via CSS Filter
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      if (user?.darkMode) {
        document.body.style.filter = 'invert(0.9) hue-rotate(180deg)';
        document.body.style.backgroundColor = '#111'; // Pure dark background
      } else {
        document.body.style.filter = 'none';
        document.body.style.backgroundColor = 'transparent';
      }
    }
  }, [user?.darkMode]);

  useEffect(() => {
    // Check local storage on app start
    const checkLoginStatus = async () => {
      try {
        const status = await AsyncStorage.getItem('@login_status');
        if (status === 'true') {
          setIsLoggedIn(true);
        }
      } catch (e) {
        console.error('Failed to load login status');
      } finally {
        setIsLoading(false);
      }
    };
    checkLoginStatus();
  }, []);

  const authContext = {
    user,
    updateUser: (newData) => setUser((prev) => ({ ...prev, ...newData })),
    login: async () => {
      try {
        await AsyncStorage.setItem('@login_status', 'true');
        setIsLoggedIn(true);
      } catch (e) {
        console.error('Failed to save login status');
      }
    },
    logout: async () => {
      try {
        await AsyncStorage.removeItem('@login_status');
        setIsLoggedIn(false);
      } catch (e) {
        console.error('Failed to clear login status');
      }
    },
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ 
          headerShown: false,
          animation: 'fade', // Smooth, premium fade transition
          presentation: 'transparentModal'
        }}>
          {!isLoggedIn ? (
            // Auth Stack
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          ) : (
            // Main App Stack
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
              <Stack.Screen name="DeliveryWorkflow" component={DeliveryWorkflowScreen} />
              <Stack.Screen name="LiveTracking" component={LiveTrackingScreen} />
              <Stack.Screen name="History" component={HistoryScreen} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} />
              <Stack.Screen name="VehicleDetails" component={VehicleDetailsScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
              <Stack.Screen name="Ratings" component={RatingsScreen} />
              <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
              <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
              <Stack.Screen name="CODSettlements" component={CODSettlementsScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
