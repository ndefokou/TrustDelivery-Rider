import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { 
  LoginRequest, RegisterRequest, AuthResponse, Rider, UpdateProfileRequest, ChangePasswordRequest,
  Delivery, DeliverySummary, VerifyOtpRequest, MarkFailedRequest, ConfirmCollectionRequest,
  Expense, CreateExpenseRequest, ExpenseSummary,
  Notification, RiderStats, DashboardStats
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
    // Don't redirect - we're using mock auth for development
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },
  getProfile: async (): Promise<Rider> => {
    const response = await api.get<{ rider: Rider }>('/auth/profile');
    return response.data.rider;
  },
  updateProfile: async (data: UpdateProfileRequest): Promise<Rider> => {
    const response = await api.put<{ rider: Rider }>('/auth/profile', data);
    return response.data.rider;
  },
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.put('/auth/password', data);
  },
};

export const deliveryApi = {
  getSummary: async (): Promise<DeliverySummary> => {
    const response = await api.get<DeliverySummary>('/deliveries/summary');
    return response.data;
  },
  getByStatus: async (status: string): Promise<Delivery[]> => {
    const response = await api.get<{ deliveries: Delivery[] }>(`/deliveries/${status}`);
    return response.data.deliveries;
  },
  getById: async (id: string): Promise<Delivery> => {
    const response = await api.get<{ delivery: Delivery }>(`/deliveries/detail/${id}`);
    return response.data.delivery;
  },
  start: async (id: string): Promise<{ message: string; delivery: Delivery; otp: string }> => {
    const response = await api.post<{ message: string; delivery: Delivery; otp: string }>(`/deliveries/start/${id}`);
    return response.data;
  },
  verifyOtp: async (data: VerifyOtpRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>('/deliveries/verify-otp', data);
    return response.data;
  },
  markFailed: async (data: MarkFailedRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>('/deliveries/mark-failed', data);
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
  confirmCollection: async (data: ConfirmCollectionRequest): Promise<{ message: string; delivery: Delivery }> => {
    const response = await api.post<{ message: string; delivery: Delivery }>('/deliveries/confirm-collection', data);
    return response.data;
  },
};

export const expenseApi = {
  create: async (data: CreateExpenseRequest): Promise<Expense> => {
    const response = await api.post<{ expense: Expense }>('/expenses', data);
    return response.data.expense;
  },
  getAll: async (): Promise<Expense[]> => {
    const response = await api.get<{ expenses: Expense[] }>('/expenses');
    return response.data.expenses;
  },
  getById: async (id: string): Promise<Expense> => {
    const response = await api.get<{ expense: Expense }>(`/expenses/${id}`);
    return response.data.expense;
  },
  getSummary: async (): Promise<ExpenseSummary> => {
    const response = await api.get<ExpenseSummary>('/expenses/summary');
    return response.data;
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
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>('/dashboard');
    return response.data;
  },
  getRiderStats: async (): Promise<RiderStats> => {
    const response = await api.get<RiderStats>('/stats');
    return response.data;
  },
};

export default api;