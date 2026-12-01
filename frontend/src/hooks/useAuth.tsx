import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authApi.getProfile()
        .then(response => {
          setUser(response.data);
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (phone: string, password: string) => {
    const response = await authApi.login(phone, password);
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('userId', response.data.userId.toString());
    
    const profileResponse = await authApi.getProfile();
    setUser(profileResponse.data);
  };

  const register = async (data: any) => {
    const response = await authApi.register(data);
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('userId', response.data.userId.toString());
    
    const profileResponse = await authApi.getProfile();
    setUser(profileResponse.data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setUser(null);
  };

  const updateUser = async (data: Partial<User>) => {
    await authApi.updateProfile(data);
    setUser(prev => prev ? { ...prev, ...data } : null);
  };

  const value = { user, isLoading, login, register, logout, updateUser };

  return (
    <AuthContext.Provider value={value}>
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