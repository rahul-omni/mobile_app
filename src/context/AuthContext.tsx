// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  loginWithOtp: (mobileNumber: string, otp: string) => Promise<{ success: boolean; message?: string }>;
  sendOtp: (mobileNumber: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      
      // Check if user data and token exist
      const [userData, token] = await Promise.all([
        storageService.getUserData(),
        storageService.getAuthToken(),
      ]);

      if (userData && token) {
        // Verify token is still valid (optional - you can add token validation here)
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        // Clear any partial data
        await storageService.clearAuthData();
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      await storageService.clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      const result = await authService.login(email, password);
      
      if (result.success && result.data) {
        // Handle both accessToken (new) and token (old) for backward compatibility
        const token = result.data.accessToken || result.data.token;
        const { user: userData, refreshToken } = result.data;
        
        if (!token || !userData) {
          return { success: false, message: 'Invalid response from server: missing token or user data' };
        }
        
        // Store auth data
        await Promise.all([
          storageService.setAuthToken(token),
          storageService.setRefreshToken(refreshToken || ''),
          storageService.setUserData(userData),
        ]);
        
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true };
      } else {
        return { success: false, message: result.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Login failed' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (mobileNumber: string) => {
    try {
      const result = await authService.sendOtp(mobileNumber);
      return result;
    } catch (error) {
      console.error('Send OTP error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to send OTP' 
      };
    }
  };

  const loginWithOtp = async (mobileNumber: string, otp: string) => {
    try {
      setIsLoading(true);
      
      const result = await authService.verifyOtp(mobileNumber, otp);
      console.log('verifyOtp result:', result);
      
      if (result.success && result.data) {
        const { user: userData, accessToken, refreshToken } = result.data;
        
        // Validate that we have required data
        if (!accessToken || !userData) {
          console.error('Missing token or user data in response:', { accessToken, userData });
          return { 
            success: false, 
            message: 'Invalid response from server: missing token or user data' 
          };
        }
        
        console.log('Storing auth data:', { hasToken: !!accessToken, hasUserData: !!userData });
        
        // Store auth data
        await Promise.all([
          storageService.setAuthToken(accessToken),
          storageService.setRefreshToken(refreshToken || ''),
          storageService.setUserData(userData),
        ]);
        
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true };
      } else {
        return { success: false, message: result.message || 'OTP verification failed' };
      }
    } catch (error) {
      console.error('OTP login error:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'OTP verification failed' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Call logout API (optional)
      await authService.logout();
      
      // Clear local storage
      await storageService.clearAuthData();
      
      // Clear state
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
      // Even if API call fails, clear local data
      await storageService.clearAuthData();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const refreshTokenValue = await storageService.getRefreshToken();
      
      if (!refreshTokenValue) {
        return false;
      }

      // Call refresh token API
      const result = await authService.refreshToken(refreshTokenValue);
      
      if (result.success && result.data) {
        // Handle both accessToken (new) and token (old) for backward compatibility
        const token = result.data.accessToken || result.data.token;
        const newRefreshToken = result.data.refreshToken;
        
        if (token) {
          // Update stored tokens
          await Promise.all([
            storageService.setAuthToken(token),
            storageService.setRefreshToken(newRefreshToken || refreshTokenValue),
          ]);
          
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    loginWithOtp,
    sendOtp,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
