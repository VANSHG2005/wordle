import api from './api';

export const customPuzzleService = {
  async create(word, clue) {
    const { data } = await api.post('/custom-puzzles', { word, clue });
    return data.puzzle;
  },
  async mine() {
    const { data } = await api.get('/custom-puzzles/mine');
    return data.puzzles;
  },
  async lookup(code) {
    const { data } = await api.get(`/custom-puzzles/${code}`);
    return data.puzzle;
  },
  async start(code) {
    const { data } = await api.post(`/custom-puzzles/${code}/start`);
    return data.game;
  },
};
