const express = require('express');
const router = express.Router();
const { createPuzzle, getPuzzleMeta, startPuzzleGame, getMyPuzzles } = require('../controllers/customPuzzleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', createPuzzle);
router.get('/mine', getMyPuzzles);
router.get('/:code', getPuzzleMeta);
router.post('/:code/start', startPuzzleGame);

module.exports = router;
