const express = require('express');
const router = express.Router();
const { getGlobal, getByCountry, getFriends, getWeekly, getMonthly } = require('../controllers/leaderboardController');
const { protect } = require('../middleware/auth');

router.get('/global', getGlobal);
router.get('/weekly', getWeekly);
router.get('/monthly', getMonthly);
router.get('/country/:country', getByCountry);
router.get('/friends', protect, getFriends);

module.exports = router;
