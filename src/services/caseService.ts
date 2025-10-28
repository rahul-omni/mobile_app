// src/services/caseService.ts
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

// Response interceptor for handling token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshTokenValue = await storageService.getRefreshToken();
        if (refreshTokenValue) {
          const { authService } = await import('./authService');
          const refreshResult = await authService.refreshToken(refreshTokenValue);
          
          if (refreshResult.success && refreshResult.data) {
            const token = refreshResult.data.accessToken || refreshResult.data.token;
            if (token) {
              await storageService.setAuthToken(token);
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return apiClient(originalRequest);
            }
          }
        }
        
        await storageService.clearAuthData();
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        await storageService.clearAuthData();
      }
    }
    
    return Promise.reject(error);
  }
);

export const caseService = {
  // Get user's saved cases
  getUserCases: async () => {
    try {
      const response = await apiClient.get('/cases/user-cases');
      // Handle response structure: response.data might have nested data or be the array directly
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch user cases',
      };
    }
  },

  // Search cases (High Court)
  searchCases: async (searchParams: {
    diaryNumber: string;
    year: string;
    court: string;
    caseType?: string;
    city?: string;
    bench?: string;
  }) => {
    try {
      const response = await apiClient.get('/cases/search', { params: searchParams });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to search cases',
      };
    }
  },

  // Search Supreme Court cases
  searchSupremeCourtCases: async (searchParams: {
    diaryNumber: string;
    year: string;
    court: string;
    caseType?: string;
    judgmentType?: string;
  }) => {
    try {
      const response = await apiClient.get('/cases/search/supremeCourt', { params: searchParams });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to search Supreme Court cases',
      };
    }
  },

  // Search District Court cases
  searchDistrictCourtCases: async (searchParams: {
    diaryNumber: string;
    year: string;
    court: string;
    caseType?: string;
    district?: string;
    courtComplex?: string;
  }) => {
    try {
      const response = await apiClient.get('/cases/search/districtCourt', { params: searchParams });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to search District Court cases',
      };
    }
  },

  // Search NCLT Court cases
  searchNcltCourtCases: async (searchParams: {
    diaryNumber: string;
    year: string;
    court: string;
    caseType?: string;
    bench?: string;
    district?: string;
  }) => {
    try {
      const response = await apiClient.get('/cases/search/ncltCourt', { params: searchParams });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to search NCLT Court cases',
      };
    }
  },

  // Save selected cases to user's collection
  saveSelectedCases: async (selectedCases: any[]) => {
    try {
      const response = await apiClient.post('/cases/user-cases', { selectedCases });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to save cases',
      };
    }
  },

  // Get case by ID
  getCaseById: async (id: string) => {
    try {
      const response = await apiClient.get(`/cases/${id}`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch case',
      };
    }
  },

  // Create new case
  createCase: async (caseData: any) => {
    try {
      const response = await apiClient.post('/cases', caseData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create case',
      };
    }
  },

  // Update case
  updateCase: async (id: string, caseData: any) => {
    try {
      const response = await apiClient.put(`/cases/${id}`, caseData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update case',
      };
    }
  },

  // Delete case
  deleteCase: async (id: string) => {
    try {
      await apiClient.delete(`/cases/${id}`);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete case',
      };
    }
  },

  // Get signed URL for PDF
  generateSignedUrl: async (filePath: string, bucketName?: string, expirationMinutes: number = 30) => {
    try {
      const response = await apiClient.post('/signed-url', {
        filePath,
        bucketName: bucketName || 'high-court-pdfs',
        expirationMinutes,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to generate signed URL',
      };
    }
  },
};

export default caseService;
