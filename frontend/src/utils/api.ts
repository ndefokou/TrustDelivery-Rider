import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { 
  LoginRequest, AuthResponse, Carrier, UpdateProfileRequest, ChangePasswordRequest,
  RegisterRequest,
  Delivery, DeliverySummary, UpdateStatusRequest, ProofOfDeliveryRequest, InternalAssignmentRequest,
  Notification, CarrierStats, Earnings
} from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },
  getProfile: async (): Promise<Carrier> => {
    const response = await api.get<{ carrier: Carrier }>('/auth/profile');
    return response.data.carrier;
  },
  updateProfile: async (data: UpdateProfileRequest): Promise<Carrier> => {
    const response = await api.put<{ carrier: Carrier }>('/auth/profile', data);
    return response.data.carrier;
  },
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.put('/auth/password', data);
  },
};

export const deliveryApi = {
  getRequests: async (): Promise<Delivery[]> => {
    const response = await api.get<{ deliveries: Delivery[] }>('/deliveries/requests');
    return response.data.deliveries;
  },
  getActive: async (): Promise<Delivery[]> => {
    const response = await api.get<{ deliveries: Delivery[] }>('/deliveries/active');
    return response.data.deliveries;
  },
  getSummary: async (): Promise<DeliverySummary> => {
    const response = await api.get<DeliverySummary>('/deliveries/summary');
    return response.data;
  },
  getById: async (id: string): Promise<Delivery> => {
    const response = await api.get<{ delivery: Delivery }>(`/deliveries/${id}`);
    return response.data.delivery;
  },
  accept: async (id: string): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>(`/deliveries/${id}/accept`);
    return response.data;
  },
  reject: async (id: string, reason?: string): Promise<{ message: string; delivery: Delivery }> => {
    const params = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    const response = await api.post<{ message: string; delivery: Delivery }>(`/deliveries/${id}/reject${params}`);
    return response.data;
  },
  updateStatus: async (id: string, data: UpdateStatusRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>(`/deliveries/${id}/status`, data);
    return response.data;
  },
  uploadProof: async (data: ProofOfDeliveryRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>('/deliveries/' + data.delivery_id + '/proof', data);
    return response.data;
  },
  assignInternally: async (id: string, data: InternalAssignmentRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>(`/deliveries/${id}/assign`, data);
    return response.data;
  },
  getHistory: async (filter?: string): Promise<Delivery[]> => {
    const params = filter ? `?filter=${filter}` : '';
    const response = await api.get<{ deliveries: Delivery[] }>(`/deliveries/history${params}`);
    return response.data.deliveries;
  },
  search: async (query: string): Promise<Delivery[]> => {
    const response = await api.get<{ deliveries: Delivery[] }>(`/deliveries/search?q=${encodeURIComponent(query)}`);
    return response.data.deliveries;
  },
};

export const settingsApi = {
  getCoverage: async (): Promise<string[]> => {
    const response = await api.get<{ coverage_zones: string[] | null }>('/settings/coverage');
    return response.data.coverage_zones || [];
  },
  updateCoverage: async (zones: string[]): Promise<Carrier> => {
    const response = await api.put<{ carrier: Carrier }>('/settings/coverage', { coverage_zones: zones });
    return response.data.carrier;
  },
  getPricing: async (): Promise<{ base_fee: number | null; price_per_km: number | null }> => {
    const response = await api.get<{ base_fee: number | null; price_per_km: number | null }>('/settings/pricing');
    return response.data;
  },
  updatePricing: async (data: { base_fee?: number; price_per_km?: number }): Promise<Carrier> => {
    const response = await api.put<{ carrier: Carrier }>('/settings/pricing', data);
    return response.data.carrier;
  },
  getCapacity: async (): Promise<{ max_capacity: number | null; active_deliveries: number }> => {
    const response = await api.get<{ max_capacity: number | null; active_deliveries: number }>('/settings/capacity');
    return response.data;
  },
  updateCapacity: async (max_capacity: number): Promise<Carrier> => {
    const response = await api.put<{ carrier: Carrier }>('/settings/capacity', { max_capacity });
    return response.data.carrier;
  },
  getZones: async (): Promise<Array<{ zone: number; price_fcfa: number; neighborhoods: string[] }>> => {
    const response = await api.get<{ zones: Array<{ zone: number; price_fcfa: number; neighborhoods: string[] }> }>('/settings/zones');
    return response.data.zones;
  },
};

export const earningsApi = {
  get: async (): Promise<Earnings> => {
    const response = await api.get<Earnings>('/earnings');
    return response.data;
  },
  getPending: async (): Promise<number> => {
    const response = await api.get<{ pending: number }>('/earnings/pending');
    return response.data.pending;
  },
};

export const notificationApi = {
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get<{ notifications: Notification[] }>('/notifications');
    return response.data.notifications;
  },
  getUnreadCount: async (): Promise<number> => {
    const response = await api.get<{ unread_count: number }>('/notifications/unread');
    return response.data.unread_count;
  },
  markAsRead: async (id: string): Promise<void> => {
    await api.post(`/notifications/read/${id}`);
  },
  markAllAsRead: async (): Promise<void> => {
    await api.post('/notifications/read-all');
  },
};

export const dashboardApi = {
  getStats: async (): Promise<DeliverySummary> => {
    const response = await api.get<DeliverySummary>('/dashboard');
    return response.data;
  },
  getCarrierStats: async (): Promise<CarrierStats> => {
    const response = await api.get<CarrierStats>('/stats');
    return response.data;
  },
};

export default api;