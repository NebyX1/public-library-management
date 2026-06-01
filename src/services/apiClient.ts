import axios from 'axios';
import { appConfig } from '../lib/config';
import type { ApiResponse } from '../types';

export const apiClient = axios.create({
  baseURL: appConfig.apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('auth-storage');
  if (!raw) return config;
  try {
    const parsed = JSON.parse(raw);
    const token = parsed?.state?.token as string | null | undefined;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    localStorage.removeItem('auth-storage');
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export function unwrap<T>(response: ApiResponse<T> | T): T {
  if (response && typeof response === 'object' && 'success' in response && 'data' in response) {
    return (response as ApiResponse<T>).data;
  }
  return response as T;
}