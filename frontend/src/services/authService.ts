import api from './api';

export const authService = {
  async register(data: any) {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  async verifyOtp(email: string, otp: string) {
    const response = await api.post('/auth/verify-otp', { email, otp });
    return response.data;
  },

  async resendOtp(email: string) {
    const response = await api.post('/auth/resend-otp', { email });
    return response.data;
  },

  async login(data: any) {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(resetToken: string, data: any) {
    const response = await api.post(`/auth/reset-password/${resetToken}`, data);
    return response.data;
  },

  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  async updateProfile(data: any) {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  async changePassword(data: any) {
    const response = await api.put('/auth/change-password', data);
    return response.data;
  }
};
