"use client";
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, RegisterData } from '../constants/types';
import { AuthStore } from '../constants/types';

export const useAuthStore = (): AuthStore => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    if (typeof window === 'undefined') {
      setIsLoading(false);
      return;
    }

    const storedToken = localStorage.getItem('token');
    console.log('[Auth] Checking stored token:', storedToken ? 'Token exists' : 'No token');
    
    if (storedToken) {
      try {
        console.log('[Auth] Fetching current user...');
        const response = await api.getCurrentUser();
        console.log('[Auth] Current user response:', response);
        
        if (response.status === 'success' && response.data?.user) {
          setUser(response.data.user);
          setToken(storedToken);
          console.log('[Auth] User authenticated:', response.data.user);
        } else {
          console.warn('[Auth] Invalid response structure:', response);
          localStorage.removeItem('token');
          setUser(null);
          setToken(null);
        }
      } catch (error) {
        console.error('[Auth] Token validation failed:', error);
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
      }
    } else {
      console.log('[Auth] No stored token found');
    }
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('[Auth] Login attempt for:', email);
      const response = await api.login(email, password);
      console.log('[Auth] Login response:', response);
      
      if (response.status === 'success' && response.data) {
        const { user: userData, token: userToken } = response.data;
        
        if (!userData || !userToken) {
          throw new Error('Invalid response: missing user or token');
        }
        
        console.log('[Auth] Login successful, storing token and user:', userData);
        localStorage.setItem('token', userToken);
        setUser(userData);
        setToken(userToken);
        console.log('[Auth] User state updated');
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('[Auth] Login error:', error);
      throw error;
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      console.log('[Auth] Registration attempt for:', userData.email);
      const response = await api.register(userData);
      console.log('[Auth] Registration response:', response);
      
      if (response.status === 'success' && response.data) {
        const { user: newUser, token: userToken } = response.data;
        console.log('[Auth] Registration data:', response.data);
        if (!newUser || !userToken) {
          throw new Error('Invalid response: missing user or token');
        }
        
        console.log('[Auth] Registration successful, storing token and user:', newUser);
        localStorage.setItem('token', userToken);
        setUser(newUser);
        setToken(userToken);
        console.log('[Auth] User state updated');
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('[Auth] Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('[Auth] Logging out user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
    console.log('[Auth] User logged out');
  };

  return { user, token, isLoading, login, register, logout, isAuthenticated: !!user };
};