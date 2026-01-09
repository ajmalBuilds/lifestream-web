// Type Definitions
export interface User {
  id: string;
  name: string;
  email: string;
  userType: 'donor' | 'hospital' | 'blood_bank';
  phone?: string;
  bloodType?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface BloodRequest {
  id: string;
  patient_name: string;
  blood_type: string;
  units_needed: number;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  status: 'pending' | 'fulfilled' | 'cancelled';
  request_date: string;
  hospital_id?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface InventoryItem {
  bloodType: string;
  units: number;
  status: 'sufficient' | 'low' | 'critical';
  expiryDate: string;
  lastUpdated: string;
}

export interface Analytics {
  totalRequests: number;
  fulfilledRequests: number;
  activeRequests: number;
  totalDonors: number;
  donationsThisMonth: number;
  emergencyRequests: number;
  responseRate: number;
  averageResponseTime: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RequestFilters {
  bloodType?: string;
  urgency?: string;
  limit?: number;
  offset?: number;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  userType: string;
  phone: string;
  bloodType: string;
  dateOfBirth: string;
  gender: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export interface DonorParams {
  latitude: number;
  longitude: number;
  bloodType?: string;
  radius?: number;
}

// Auth Store Hook
export interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
}

// Login Screen Component
export interface LoginScreenProps {
  onSwitchToRegister: () => void;
}

// Register Screen Component
export interface RegisterScreenProps {
  onSwitchToLogin: () => void;
}