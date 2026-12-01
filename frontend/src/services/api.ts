import axios from 'axios';
import { AuthResponse } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (phone: string, password: string) => 
    api.post<AuthResponse>('/auth/login', { phone, password }),
  register: (data: any) => 
    api.post<AuthResponse>('/auth/register', data),
  getProfile: () => 
    api.get('/auth/profile'),
  updateProfile: (data: any) => 
    api.put('/auth/profile', data),
  deleteProfile: (password: string) => 
    api.delete('/auth/profile', { data: { password } }),
};

export const accountsApi = {
  getAll: () => 
    api.get('/accounts'),
  create: (data: any) => 
    api.post('/accounts', data),
  update: (id: number, data: any) => 
    api.put(`/accounts/${id}`, data),
  delete: (id: number) => 
    api.delete(`/accounts/${id}`),
};

export const categoriesApi = {
  getAll: () => 
    api.get('/categories'),
  getWithLimits: () => 
    api.get('/categories/limits'),
  create: (data: any) => 
    api.post('/categories', data),
  update: (id: number, data: any) => 
    api.put(`/categories/${id}`, data),
  delete: (id: number) => 
    api.delete(`/categories/${id}`),
};

export const transactionsApi = {
  getAll: (filters?: any) => 
    api.get('/transactions', { params: filters }),
  getIncomeStats: () => 
    api.get('/transactions/income-stats'),
  create: (data: any) => 
    api.post('/transactions', data),
  update: (id: number, data: any) => 
    api.put(`/transactions/${id}`, data),
  delete: (id: number) => 
    api.delete(`/transactions/${id}`),
};

export const exportApi = {
  generateReport: (data: any) => 
    api.post('/export/report', data, { responseType: 'blob' }),
};

export default api;