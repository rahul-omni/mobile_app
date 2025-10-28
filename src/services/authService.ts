// src/services/authService.ts
import axios from 'axios';
import { storageService } from './storageService';

// Base API configuration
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
    // Add auth token if available
    const token = await storageService.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh token
        const refreshTokenValue = await storageService.getRefreshToken();
        if (refreshTokenValue) {
          const refreshResult = await authService.refreshToken(refreshTokenValue);
          
          if (refreshResult.success && refreshResult.data) {
            // Handle both accessToken (new) and token (old) for backward compatibility
            const token = refreshResult.data.accessToken || refreshResult.data.token;
            if (token) {
              await storageService.setAuthToken(token);
              
              // Retry the original request with new token
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return apiClient(originalRequest);
            }
          }
        }
        
        // If refresh fails (refresh token expired after 7 days, not in backend database, etc.)
        // Clear auth data - user needs to login again
        console.log('Refresh token expired or invalid. User must login again.');
        await storageService.clearAuthData();
        
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear auth data on any error during refresh
        await storageService.clearAuthData();
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API functions
export const authService = {
  // Organization login
  login: async (email: string, password: string) => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  // Send OTP for individual login
  sendOtp: async (mobileNumber: string) => {
    try {
      console.log('sendOtp request', mobileNumber);
      
      // MOCK MODE: For testing purposes
      const MOCK_NUMBER = '9999999999';
      if (mobileNumber === MOCK_NUMBER) {
        console.log('Using MOCK OTP for testing');
        return {
          success: true,
          data: {
            mobileNumber: MOCK_NUMBER,
            status: 'PENDING'
          }
        };
      }
      
      const response = await apiClient.post('/auth/send-otp', {
        mobileNumber,
      });
      console.log('sendOtp response', response.data);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      console.log("error", error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send OTP',
      };
    }
  },

  // Verify OTP for mobile
  verifyOtp: async (mobileNumber: string, otp: string) => {
    try {
      // MOCK MODE: For testing purposes
      const MOCK_NUMBER = '9999999999';
      const MOCK_OTP = '123456';
      
      if (mobileNumber === MOCK_NUMBER && otp === MOCK_OTP) {
        console.log('Using MOCK authentication for testing');
        return {
          success: true,
          data: {
            user: {
              id: 'mock-user-123',
              name: 'Test User',
              email: 'test@example.com',
              mobileNumber: MOCK_NUMBER
            },
            accessToken: 'mock-jwt-token-for-testing',
            refreshToken: 'mock-refresh-token-for-testing'
          }
        };
      }
      
      const response = await apiClient.post('/auth/verify-otp-mobile', {
        mobileNumber,
        otp,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'OTP verification failed',
      };
    }
  },

  // Register new user
  register: async (userData: {
    name: string;
    email: string;
    mobileNumber: string;
    password: string;
    role: 'lawyer' | 'client';
  }) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  },

  // Forgot password
  forgotPassword: async (email: string) => {
    try {
      const response = await apiClient.post('/auth/forgot-password', {
        email,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send reset email',
      };
    }
  },

  // Reset password
  resetPassword: async (token: string, newPassword: string) => {
    try {
      const response = await apiClient.post('/auth/reset-password', {
        token,
        newPassword,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Password reset failed',
      };
    }
  },

  // Refresh token
  // Note: Backend doesn't store refresh tokens in database
  // If refresh token expires after 7 days, user must login again
  refreshToken: async (refreshToken: string) => {
    try {
      const response = await apiClient.post('/auth/refresh-token', {
        refreshToken,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      // If error is 401 or 403, refresh token has expired or is invalid
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Refresh token rejected by backend - token expired or invalid');
      }
      return {
        success: false,
        message: error.response?.data?.message || 'Token refresh failed',
      };
    }
  },

  // Logout
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
      // Clear local storage/tokens
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Logout failed',
      };
    }
  },
};

export default authService;
