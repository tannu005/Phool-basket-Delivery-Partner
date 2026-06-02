import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        // Fetch real user data from backend
        const response = await api.get('/auth/me');
        if (response.data.success) {
          const userData = response.data.data.user;
          if (userData.role !== 'delivery_partner' && userData.role !== 'admin') {
            await logout();
            return;
          }
          setUser(userData);
          setIsLoggedIn(true);
        } else {
          await logout();
        }
      }
    } catch (e) {
      console.error('Session restore failed:', e);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const { accessToken } = response.data.data;
        await AsyncStorage.setItem('@auth_token', accessToken);
        
        // Fetch user info after token is set
        const userRes = await api.get('/auth/me');
        const userData = userRes.data.data.user;
        
        // Ensure user is actually a delivery partner or admin
        if (userData.role !== 'delivery_partner' && userData.role !== 'admin') {
          await AsyncStorage.removeItem('@auth_token');
          return { success: false, message: 'Unauthorized. This app is only for Delivery Partners and Admins.' };
        }

        setUser(userData);
        setIsLoggedIn(true);
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.error || 'Network error occurred' 
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('@auth_token');
      setUser(null);
      setIsLoggedIn(false);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const registerDeliveryPartner = async (userData) => {
    try {
      const response = await api.post('/auth/delivery/register-new', userData);
      if (response.data.success) {
        const { token, user: newUser } = response.data.data;
        await AsyncStorage.setItem('@auth_token', token);
        setUser(newUser);
        setIsLoggedIn(true);
        return { success: true };
      }
      return { success: false, message: response.data.message || 'Registration failed' };
    } catch (error) {
      console.error('Registration error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.response?.data?.error || 'Network error occurred' 
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isLoggedIn,
        login,
        logout,
        registerDeliveryPartner,
        updateUser: (newData) => setUser((prev) => ({ ...prev, ...newData })),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
