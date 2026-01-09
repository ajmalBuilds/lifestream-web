"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "../services/api";
import {
  User,
  RegisterData,
  BloodRequest,
  InventoryItem,
  Analytics,
  RequestFilters
} from '../constants/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isLoadingData: boolean;
  requests: BloodRequest[];
  activeRequests: BloodRequest[];
  inventory: InventoryItem[];
  analytics: Analytics | null;
  filters: RequestFilters;
  setFilters: (filters: RequestFilters) => void;
  loadData: () => Promise<void>;
}


const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [filters, setFilters] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.getCurrentUser();
      if (res.status === "success" && res.data?.user) {
        setUser(res.data.user);
        setToken(storedToken);
      } else {
        localStorage.removeItem("token");
      }
    } catch {
      localStorage.removeItem("token");
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    if (res.status !== "success" || !res.data) {
      throw new Error("Login failed");
    }

    localStorage.setItem("token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const register = async (data: RegisterData) => {
    const res = await api.register(data);
    if (res.status !== "success" || !res.data) {
      throw new Error("Registration failed");
    }

    localStorage.setItem("token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  const loadData = async () => {
      setIsLoadingData(true);
      try {
          const res = await api.getActiveRequests(filters);
          const res2= await api.getUserRequestHistory();
          if (res.status === 'success') {
            setActiveRequests(res.data?.requests || []);
          }
          if (res2.status === 'success') {
            setRequests(res2.data?.requests || []);
          }
          const inv = await api.getInventory();
          if (inv.status === 'success') {
            setInventory(inv.data?.inventory || []);
          }
          const stats = await api.getAnalytics();
          if (stats.status === 'success' && stats.data) {
            setAnalytics(stats.data);
          }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoadingData(false);
      }
    };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        isLoadingData,
        requests,
        activeRequests,
        inventory,
        analytics,
        filters,
        setFilters,
        loadData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
