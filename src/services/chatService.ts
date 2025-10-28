// src/services/chatService.ts
import axios from 'axios';
import { storageService } from './storageService';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await storageService.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const chatService = {
  // Get all chats
  getChats: async () => {
    try {
      const response = await apiClient.get('/chats');
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch chats',
      };
    }
  },

  // Get messages for a chat
  getMessages: async (chatId: string) => {
    try {
      const response = await apiClient.get(`/chats/${chatId}/messages`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch messages',
      };
    }
  },

  // Send message
  sendMessage: async (chatId: string, message: string) => {
    try {
      const response = await apiClient.post(`/chats/${chatId}/messages`, {
        message,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send message',
      };
    }
  },

  // Create new chat
  createChat: async (participantId: string) => {
    try {
      const response = await apiClient.post('/chats', {
        participantId,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create chat',
      };
    }
  },
};

export default chatService;
