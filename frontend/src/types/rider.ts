export interface Rider {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  national_id: string | null;
  motorbike_brand: string | null;
  motorbike_model: string | null;
  motorbike_plate: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  profile_photo_url: string | null;
  is_active: boolean;
  is_verified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  phone: string;
  email?: string;
  password: string;
  national_id?: string;
  motorbike_brand?: string;
  motorbike_model?: string;
  motorbike_plate?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
}

export interface AuthResponse {
  token: string;
  rider: Rider;
}

export interface UpdateProfileRequest {
  full_name?: string;
  email?: string;
  national_id?: string;
  motorbike_brand?: string;
  motorbike_model?: string;
  motorbike_plate?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  profile_photo_url?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}