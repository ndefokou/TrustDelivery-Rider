import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/utils/api';
import type { Carrier } from '@/types';

interface AuthContextType {
  carrier: Carrier | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  setAuthData: (token: string, carrier: Carrier) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_CARRIER: Carrier = {
  id: 'cda6730b-9d95-4c5c-9111-50f8d606a427',
  company_name: 'FastExpress',
  phone: '+237699999999',
  email: 'fastexpress@trustdelivery.com',
  address: 'Bastos, Yaoundé',
  coverage_zones: ['Bastos', 'Melen', 'Odza', 'Emana'],
  max_capacity: 200,
  base_fee: 1500,
  price_per_km: 200,
  performance_score: 97.5,
  total_deliveries: 500,
  completed_deliveries: 485,
  failed_deliveries: 15,
  total_revenue: 1350000,
  is_active: true,
  is_verified: true,
};

const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true' || import.meta.env.MODE === 'development';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [carrier, setCarrier] = useState<Carrier | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    
    if (DEV_MODE && !storedToken) {
      const mockToken = 'mock-token-for-development';
      localStorage.setItem('token', mockToken);
      setCarrier(MOCK_CARRIER);
      setToken(mockToken);
      setIsLoading(false);
      return;
    }

    if (storedToken) {
      setToken(storedToken);
      authApi.getProfile()
        .then((profile) => {
          setCarrier(profile);
        })
        .catch((error) => {
          console.error('Failed to fetch profile:', error);
          if (DEV_MODE) {
            setCarrier(MOCK_CARRIER);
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
    setCarrier(response.carrier);
  };

  const setAuthData = (newToken: string, newCarrier: Carrier) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setCarrier(newCarrier);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCarrier(null);
  };

  const refreshProfile = async () => {
    if (DEV_MODE && token?.startsWith('mock-')) {
      setCarrier(MOCK_CARRIER);
      return;
    }
    try {
      const profile = await authApi.getProfile();
      setCarrier(profile);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        carrier,
        token,
        isAuthenticated: !!token && !!carrier,
        isLoading,
        login,
        setAuthData,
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