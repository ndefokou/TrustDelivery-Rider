import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/utils/api';
import type { Rider, RegisterRequest } from '@/types';

interface AuthContextType {
  rider: Rider | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_RIDER: Rider = {
  id: 'cda6730b-9d95-4c5c-9111-50f8d606a427',
  full_name: 'Test Rider',
  phone: '+237699999999',
  email: 'test@trustdelivery.com',
  national_id: null,
  motorbike_brand: null,
  motorbike_model: null,
  motorbike_plate: null,
  emergency_contact_name: null,
  emergency_contact_phone: null,
  profile_photo_url: null,
  is_active: true,
  is_verified: true,
};

const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true' || import.meta.env.MODE === 'development';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [rider, setRider] = useState<Rider | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    
    if (DEV_MODE && !storedToken) {
      const mockToken = 'mock-token-for-development';
      localStorage.setItem('token', mockToken);
      setRider(MOCK_RIDER);
      setToken(mockToken);
      setIsLoading(false);
      return;
    }

    if (storedToken) {
      setToken(storedToken);
      authApi.getProfile()
        .then((profile) => {
          setRider(profile);
        })
        .catch((error) => {
          console.error('Failed to fetch profile:', error);
          if (DEV_MODE) {
            setRider(MOCK_RIDER);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    localStorage.setItem('token', response.token);
    setToken(response.token);
    setRider(response.rider);
  };

  const register = async (data: RegisterRequest) => {
    const response = await authApi.register(data);
    localStorage.setItem('token', response.token);
    setToken(response.token);
    setRider(response.rider);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setRider(null);
  };

  const refreshProfile = async () => {
    if (DEV_MODE && token?.startsWith('mock-')) {
      setRider(MOCK_RIDER);
      return;
    }
    try {
      const profile = await authApi.getProfile();
      setRider(profile);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        rider,
        token,
        isAuthenticated: !!token && !!rider,
        isLoading,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}