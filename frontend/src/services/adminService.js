import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  users: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  words: (params) => api.get('/admin/words', { params }).then((r) => r.data),
  createWord: (payload) => api.post('/admin/words', payload).then((r) => r.data),
  bulkWords: (words) => api.post('/admin/words/bulk', { words }).then((r) => r.data),
  updateWord: (id, payload) => api.put(`/admin/words/${id}`, payload).then((r) => r.data),
  deleteWord: (id) => api.delete(`/admin/words/${id}`).then((r) => r.data),
};
