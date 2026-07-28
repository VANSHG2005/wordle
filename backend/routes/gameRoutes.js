const express = require('express');
const router = express.Router();
const {
  startGame,
  submitGuess,
  forfeitGame,
  getDailyStatus,
  getArchiveDates,
  startArchiveGame,
  getGameAnalysis,
  getGame,
  getHistory,
  getStats,
} = require('../controllers/gameController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/start', startGame);
router.get('/daily/status', getDailyStatus);
router.get('/history', getHistory);
router.get('/stats', getStats);

// Puzzle archive - replay any past daily word
router.get('/archive', getArchiveDates);
router.post('/archive/start', startArchiveGame);

router.get('/:id', getGame);
router.post('/:id/guess', submitGuess);
router.post('/:id/forfeit', forfeitGame);
router.get('/:id/analysis', getGameAnalysis); // WordleBot-style breakdown

module.exports = router;
