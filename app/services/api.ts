// api.ts
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import {
  ApiResponse,
  AuthResponse,
  User,
  BloodRequest,
  InventoryItem,
  Analytics,
  RequestFilters,
  RegisterData,
  DonorParams
} from '../constants/types';

export const API_BASE = 'https://lifestream-backend-he53.onrender.com';

const testBackendConnection = async () => {
  try {
    console.log('[API] Testing backend connection to:', API_BASE);
    const response = await fetch(`${API_BASE}/health`, { method: 'GET' });
    console.log('[API] Backend health check:', response.ok);
    return response.ok;
  } catch (error) {
    console.error('[API] Backend is not accessible:', error);
    return false;
  }
};

// Axios instance with enhanced configuration
const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 second timeout
  withCredentials: false, // Set to true if backend requires credentials
});

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('[API] Token attached to request');
      } else {
        console.log('[API] No token available');
      }
    }
    
    if (config.data) {
      console.log('[API] Request data:', config.data);
    }
    
    return config;
  },
  (error) => {
    console.error('[API] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`[API] Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error: AxiosError<{ message?: string; error?: string }>) => {
    console.error('[API] Error details:', {
      message: error.message,
      code: error.code,
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      responseData: error.response?.data,
    });

    let message = 'Request failed';
    
    // Handle different error types
    if (error.code === 'ERR_NETWORK') {
      message = 'Network error: Unable to connect to server. Please check if the backend is running and CORS is configured correctly.';
      console.error('[API] CORS or network issue detected');
    } else if (error.code === 'ECONNABORTED') {
      message = 'Request timeout: Server took too long to respond';
    } else if (error.response) {
      // Server responded with error
      message = error.response.data?.message || 
                error.response.data?.error || 
                `Server error: ${error.response.status}`;
      
      // Handle specific status codes
      if (error.response.status === 401) {
        console.warn('[API] Unauthorized - clearing token');
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
        message = 'Authentication failed. Please login again.';
      } else if (error.response.status === 404) {
        message = 'API endpoint not found';
      } else if (error.response.status === 500) {
        message = 'Server error. Please try again later.';
      }
    } else if (error.request) {
      // Request was made but no response received
      message = 'No response from server. Please check your connection.';
    }
    
    console.error('[API] Final error message:', message);
    return Promise.reject(new Error(message));
  }
);

// Helper function to handle API calls with better error messages
const handleApiCall = async <T>(
  apiCall: () => Promise<T>,
  context: string
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error) {
    console.error(`[API] ${context} failed:`, error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`${context} failed`);
  }
};

// API Service
export const api = {
  // Test backend connection
  testConnection: testBackendConnection,

  // Auth
  login: async (email: string, password: string): Promise<ApiResponse<AuthResponse>> => {
    return handleApiCall(async () => {
      console.log('[API] Login request for:', email);
      
      // Test connection first
      const isConnected = await testBackendConnection();
      if (!isConnected) {
        console.warn('[API] Backend may be unreachable');
        throw new Error('Cannot connect to backend server. Please try again later.');
      }
      
      const response = await axiosInstance.post<ApiResponse<AuthResponse>>('/api/auth/login', {
        email,
        password,
      });
      console.log('[API] Login response received:', response.data);
      return response.data;
    }, 'Login');
  },

  register: async (userData: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    return handleApiCall(async () => {
      console.log('[API] Register request for:', userData.email);
      
      // Test connection first
      const isConnected = await testBackendConnection();
      if (!isConnected) {
        console.warn('[API] Backend may be unreachable');
        throw new Error('Cannot connect to backend server. Please try again later.');
      }
      
      const response = await axiosInstance.post<ApiResponse<AuthResponse>>('/api/auth/register', userData);
      console.log('[API] Register response received:', response.data);
      return response.data;
    }, 'Registration');
  },

  getCurrentUser: async (): Promise<ApiResponse<{ user: User }>> => {
    return handleApiCall(async () => {
      console.log('[API] Fetching current user');
      const response = await axiosInstance.get<ApiResponse<{ user: User }>>('/api/auth/me');
      console.log('[API] Current user response:', response.data);
      return response.data;
    }, 'Get current user');
  },

  // Blood Requests
  getActiveRequests: async (filters: RequestFilters = {}): Promise<ApiResponse<{ requests: BloodRequest[] }>> => {
    return handleApiCall(async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, String(value));
      });
      console.log('[API] Fetching active requests with filters:', filters);
      const response = await axiosInstance.get<ApiResponse<{ requests: BloodRequest[] }>>(`/api/requests/active?${params}`);
      console.log('[API] Active requests received:', response.data);
      return response.data;
    }, 'Get active requests');
  },

  getUserRequestHistory: async (): Promise<ApiResponse<{ requests: BloodRequest[] }>> => {
    return handleApiCall(async () => {
      console.log('[API] Fetching user request history');
      const response = await axiosInstance.get<ApiResponse<{ requests: BloodRequest[] }>>('/api/requests/user/history');
      console.log('[API] User request history received:', response.data);
      return response.data;
    }, 'Get user request history');
  },

  createRequest: async (data: Partial<BloodRequest>): Promise<ApiResponse<BloodRequest>> => {
    return handleApiCall(async () => {
      console.log('[API] Creating request:', data);
      const response = await axiosInstance.post<ApiResponse<BloodRequest>>('/api/requests/create', data);
      console.log('[API] Request created:', response.data);
      return response.data;
    }, 'Create request');
  },

  getRequestDetails: async (id: string): Promise<ApiResponse<BloodRequest>> => {
    return handleApiCall(async () => {
      console.log('[API] Fetching request details for ID:', id);
      const response = await axiosInstance.get<ApiResponse<BloodRequest>>(`/api/requests/${id}`);
      console.log('[API] Request details received:', response.data);
      return response.data;
    }, 'Get request details');
  },

  getRequestResponses: async (id: string): Promise<ApiResponse<any>> => {
    return handleApiCall(async () => {
      console.log('[API] Fetching request responses for ID:', id);
      const response = await axiosInstance.get<ApiResponse<any>>(`/api/requests/${id}/responses`);
      console.log('[API] Request responses received:', response.data);
      return response.data;
    }, 'Get request responses');
  },

  selectDonor: async (id: string, donorId: string): Promise<ApiResponse<any>> => {
    return handleApiCall(async () => {
      console.log('[API] Selecting donor:', { requestId: id, donorId });
      const response = await axiosInstance.post<ApiResponse<any>>(`/api/requests/${id}/select-donor`, {
        donorId,
      });
      console.log('[API] Donor selected:', response.data);
      return response.data;
    }, 'Select donor');
  },

  // Donors
  getNearbyDonors: async (params: DonorParams): Promise<ApiResponse<any>> => {
    return handleApiCall(async () => {
      const searchParams = new URLSearchParams(
        Object.entries(params).reduce((acc, [key, value]) => {
          if (value !== undefined) acc[key] = String(value);
          return acc;
        }, {} as Record<string, string>)
      );
      console.log('[API] Fetching nearby donors with params:', params);
      const response = await axiosInstance.get<ApiResponse<any>>(`/api/users/donors/nearby?${searchParams}`);
      console.log('[API] Nearby donors received:', response.data);
      return response.data;
    }, 'Get nearby donors');
  },

  // Mock APIs for features not yet available
  getInventory: async (): Promise<ApiResponse<{ inventory: InventoryItem[] }>> => {
    console.log('[API] Fetching inventory (mock)');
    return {
      status: 'success',
      data: {
        inventory: [
          { bloodType: 'A+', units: 45, status: 'sufficient', expiryDate: '2025-03-15', lastUpdated: new Date().toISOString() },
          { bloodType: 'A-', units: 12, status: 'low', expiryDate: '2025-02-28', lastUpdated: new Date().toISOString() },
          { bloodType: 'B+', units: 32, status: 'sufficient', expiryDate: '2025-03-20', lastUpdated: new Date().toISOString() },
          { bloodType: 'B-', units: 8, status: 'critical', expiryDate: '2025-02-15', lastUpdated: new Date().toISOString() },
          { bloodType: 'AB+', units: 18, status: 'low', expiryDate: '2025-03-10', lastUpdated: new Date().toISOString() },
          { bloodType: 'AB-', units: 5, status: 'critical', expiryDate: '2025-02-20', lastUpdated: new Date().toISOString() },
          { bloodType: 'O+', units: 67, status: 'sufficient', expiryDate: '2025-03-25', lastUpdated: new Date().toISOString() },
          { bloodType: 'O-', units: 23, status: 'low', expiryDate: '2025-03-05', lastUpdated: new Date().toISOString() },
        ],
      },
    };
  },

  updateInventory: async (bloodType: string, units: number): Promise<ApiResponse<any>> => {
    console.log('[API] Updating inventory (mock):', { bloodType, units });
    return {
      status: 'success',
      message: 'Inventory updated successfully',
      data: { bloodType, units, timestamp: new Date().toISOString() },
    };
  },

  getAnalytics: async (): Promise<ApiResponse<Analytics>> => {
    console.log('[API] Fetching analytics (mock)');
    return {
      status: 'success',
      data: {
        totalRequests: 247,
        fulfilledRequests: 189,
        activeRequests: 12,
        totalDonors: 1543,
        donationsThisMonth: 89,
        emergencyRequests: 5,
        responseRate: 76.5,
        averageResponseTime: '18 mins',
      },
    };
  },
};
