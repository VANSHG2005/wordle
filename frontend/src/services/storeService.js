import api from './api';

export const storeService = {
  async list() {
    const { data } = await api.get('/store');
    return data.items;
  },
  async purchase(key) {
    const { data } = await api.post(`/store/${key}/purchase`);
    return data;
  },
};
