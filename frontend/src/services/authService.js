import api, { setAccessToken } from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    setAccessToken(data.accessToken);
    return data.user;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    setAccessToken(data.accessToken);
    return data.user;
  },
  async logout() {
    await api.post('/auth/logout');
    setAccessToken(null);
  },
  async refresh() {
    const { data } = await api.post('/auth/refresh');
    setAccessToken(data.accessToken);
    return data.accessToken;
  },
  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  async resetPassword(token, password) {
    const { data } = await api.post('/auth/reset-password', { token, password });
    return data;
  },
  async changePassword(currentPassword, newPassword) {
    const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
    return data;
  },
  async getProfile() {
    const { data } = await api.get('/users/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data.user;
  },
  async uploadAvatar(file) {
    const form = new FormData();
    form.append('avatar', file);
    const { data } = await api.put('/users/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.user;
  },
  async deleteAccount() {
    const { data } = await api.delete('/users/profile');
    return data;
  },
  async updateCosmetics(payload) {
    const { data } = await api.put('/users/cosmetics', payload);
    return data.user;
  },
};
