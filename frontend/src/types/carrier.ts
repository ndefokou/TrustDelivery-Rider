export interface Carrier {
  id: string;
  company_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  coverage_zones: string[] | null;
  max_capacity: number | null;
  base_fee: number | null;
  price_per_km: number | null;
  performance_score: number | null;
  total_deliveries: number | null;
  completed_deliveries: number | null;
  failed_deliveries: number | null;
  total_revenue: number | null;
  is_active: boolean;
  is_verified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  carrier: Carrier;
}

export interface UpdateProfileRequest {
  company_name?: string;
  email?: string;
  address?: string;
  coverage_zones?: string[];
  max_capacity?: number;
  base_fee?: number;
  price_per_km?: number;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface RegisterRequest {
  company_name: string;
  phone: string;
  email: string;
  password: string;
  address?: string;
}