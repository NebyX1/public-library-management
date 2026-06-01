import { apiClient, unwrap } from './apiClient';
import type { AdminUser, ApiResponse, LoginData, LoginRequest, Verify2FAResponse } from '../types';

export const authService = {
  async login(payload: LoginRequest) {
    const { data } = await apiClient.post<ApiResponse<LoginData>>('/api/auth/login', payload);
    return unwrap(data);
  },
  async verify2FA(code: string, pendingToken: string) {
    const { data } = await apiClient.post<ApiResponse<Verify2FAResponse>>(
      '/api/auth/verify-2fa',
      { code },
      { headers: { Authorization: `Bearer ${pendingToken}` } },
    );
    return unwrap(data);
  },
  async me() {
    const { data } = await apiClient.get<ApiResponse<{ user: AdminUser }>>('/api/auth/me');
    return unwrap(data).user;
  },
  async refresh() {
    const { data } = await apiClient.post<ApiResponse<{ access_token: string; user: AdminUser }>>('/api/auth/refresh');
    return unwrap(data);
  },
  async logout() {
    await apiClient.post('/api/auth/logout');
  },
};