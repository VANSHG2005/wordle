import api from './api';

export const gameService = {
  async start(mode, difficulty, timeLimitSeconds) {
    const { data } = await api.post('/games/start', { mode, difficulty, timeLimitSeconds });
    return data;
  },
  async guess(gameId, guess) {
    const { data } = await api.post(`/games/${gameId}/guess`, { guess });
    return data;
  },
  async forfeit(gameId) {
    const { data } = await api.post(`/games/${gameId}/forfeit`);
    return data;
  },
  async dailyStatus() {
    const { data } = await api.get('/games/daily/status');
    return data;
  },
  async archiveDates() {
    const { data } = await api.get('/games/archive');
    return data.dates;
  },
  async startArchive(date) {
    const { data } = await api.post('/games/archive/start', { date });
    return data;
  },
  async analysis(gameId) {
    const { data } = await api.get(`/games/${gameId}/analysis`);
    return data.analysis;
  },
  async getGame(gameId) {
    const { data } = await api.get(`/games/${gameId}`);
    return data.game;
  },
  async history(params = {}) {
    const { data } = await api.get('/games/history', { params });
    return data;
  },
  async stats() {
    const { data } = await api.get('/games/stats');
    return data.stats;
  },
};
