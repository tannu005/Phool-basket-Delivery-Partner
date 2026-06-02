import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const API_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to inject the JWT token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiry or global errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Optionally handle 401 Unauthorized globally here
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized access, maybe log out user?');
      // await AsyncStorage.removeItem('@auth_token');
      // Navigate to login (requires navigation ref setup if done globally)
    }
    return Promise.reject(error);
  }
);

export default api;
