// src/services/storageService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/api';

export const storageService = {
  // Store data securely
  setItem: async (key: string, value: any): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Error storing data:', error);
      throw error;
    }
  },

  // Retrieve data
  getItem: async (key: string): Promise<any> => {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error retrieving data:', error);
      return null;
    }
  },

  // Remove data
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing data:', error);
      throw error;
    }
  },

  // Clear all data
  clear: async (): Promise<void> => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  },

  // Auth-specific methods
  setAuthToken: async (token: string): Promise<void> => {
    if (!token) {
      throw new Error('Cannot store undefined or null token');
    }
    await storageService.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  getAuthToken: async (): Promise<string | null> => {
    return await storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  setRefreshToken: async (token: string): Promise<void> => {
    if (!token) {
      console.warn('Attempting to store undefined refresh token');
      return; // Skip storing if undefined
    }
    await storageService.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
  },

  getRefreshToken: async (): Promise<string | null> => {
    return await storageService.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  setUserData: async (userData: any): Promise<void> => {
    if (!userData) {
      throw new Error('Cannot store undefined or null user data');
    }
    await storageService.setItem(STORAGE_KEYS.USER_DATA, userData);
  },

  getUserData: async (): Promise<any> => {
    return await storageService.getItem(STORAGE_KEYS.USER_DATA);
  },

  // Clear auth data
  clearAuthData: async (): Promise<void> => {
    await Promise.all([
      storageService.removeItem(STORAGE_KEYS.AUTH_TOKEN),
      storageService.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
      storageService.removeItem(STORAGE_KEYS.USER_DATA),
    ]);
  },
};

export default storageService;
