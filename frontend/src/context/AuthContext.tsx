import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import type { User, AuthResponse, APIResponse } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: 'owner' | 'customer') => Promise<User>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await api.get<APIResponse<any>>('/auth/profile');
      if (response.data.success) {
        const data = response.data.data;
        if (data.user) {
          setUser({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: 'customer',
            created_at: data.user.created_at,
            updated_at: data.user.updated_at,
          });
        } else {
          setUser(data);
        }
      } else {
        logout();
      }
    } catch (err) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    const response = await api.post<APIResponse<AuthResponse>>('/auth/login', { email, password });
    const { token: newToken, user: authUser } = response.data.data!;
    
    localStorage.setItem('token', newToken);
    setToken(newToken);
    
    const tempUser: User = {
      id: authUser.id,
      name: authUser.name,
      email: authUser.email,
      role: authUser.role,
      created_at: '',
      updated_at: '',
    };
    setUser(tempUser);
    return tempUser;
  };

  const register = async (name: string, email: string, password: string, role: 'owner' | 'customer'): Promise<User> => {
    const response = await api.post<APIResponse<AuthResponse>>('/auth/register', { name, email, password, role });
    const { token: newToken, user: authUser } = response.data.data!;
    
    localStorage.setItem('token', newToken);
    setToken(newToken);
    
    const tempUser: User = {
      id: authUser.id,
      name: authUser.name,
      email: authUser.email,
      role: authUser.role,
      created_at: '',
      updated_at: '',
    };
    setUser(tempUser);
    return tempUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchProfile();
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
