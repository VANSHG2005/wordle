import api from './api';

export const leaderboardService = {
  async global(sort = 'xp', page = 1) {
    const { data } = await api.get('/leaderboard/global', { params: { sort, page } });
    return data;
  },
  async weekly() {
    const { data } = await api.get('/leaderboard/weekly');
    return data.users;
  },
  async monthly() {
    const { data } = await api.get('/leaderboard/monthly');
    return data.users;
  },
  async byCountry(country, sort = 'xp') {
    const { data } = await api.get(`/leaderboard/country/${encodeURIComponent(country)}`, { params: { sort } });
    return data.users;
  },
  async friends() {
    const { data } = await api.get('/leaderboard/friends');
    return data.users;
  },
};
