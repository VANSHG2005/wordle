const User = require('../models/User');
const Game = require('../models/Game');
const asyncHandler = require('../utils/asyncHandler');

const SORT_FIELD_MAP = {
  xp: { xp: -1 },
  wins: { gamesWon: -1 },
  streak: { highestStreak: -1 },
};

const projectPublic = 'username avatar country xp level gamesPlayed gamesWon currentStreak highestStreak activeAvatarFrame';

// @desc    Global leaderboard, sortable by xp | wins | streak
// @route   GET /api/leaderboard/global?sort=xp&page=1&limit=20
const getGlobal = asyncHandler(async (req, res) => {
  const sortKey = SORT_FIELD_MAP[req.query.sort] ? req.query.sort : 'xp';
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);

  const [users, total] = await Promise.all([
    User.find({ isBanned: false })
      .select(projectPublic)
      .sort(SORT_FIELD_MAP[sortKey])
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments({ isBanned: false }),
  ]);

  res.json({ success: true, sort: sortKey, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// @desc    Leaderboard scoped to a country
// @route   GET /api/leaderboard/country/:country
const getByCountry = asyncHandler(async (req, res) => {
  const sortKey = SORT_FIELD_MAP[req.query.sort] ? req.query.sort : 'xp';
  const users = await User.find({ country: req.params.country, isBanned: false })
    .select(projectPublic)
    .sort(SORT_FIELD_MAP[sortKey])
    .limit(100);
  res.json({ success: true, country: req.params.country, users });
});

// @desc    Leaderboard scoped to the logged-in user's friends
// @route   GET /api/leaderboard/friends
const getFriends = asyncHandler(async (req, res) => {
  const me = await User.findById(req.user._id).select('friends');
  const users = await User.find({ _id: { $in: [...me.friends, req.user._id] } })
    .select(projectPublic)
    .sort({ xp: -1 });
  res.json({ success: true, users });
});

/**
 * Shared helper for weekly/monthly leaderboards: aggregates wins & average
 * attempts from the Game collection within a date range, joined to user info.
 */
const getWindowedLeaderboard = async (since) => {
  return Game.aggregate([
    { $match: { status: 'won', completedAt: { $gte: since } } },
    {
      $group: {
        _id: '$user',
        wins: { $sum: 1 },
        avgAttempts: { $avg: { $size: '$guesses' } },
        totalXP: { $sum: '$xpEarned' },
      },
    },
    { $sort: { wins: -1, totalXP: -1 } },
    { $limit: 50 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$user._id',
        username: '$user.username',
        avatar: '$user.avatar',
        country: '$user.country',
        wins: 1,
        avgAttempts: { $round: ['$avgAttempts', 2] },
        totalXP: 1,
      },
    },
  ]);
};

// @desc    Weekly leaderboard (rolling 7 days)
// @route   GET /api/leaderboard/weekly
const getWeekly = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const users = await getWindowedLeaderboard(since);
  res.json({ success: true, since, users });
});

// @desc    Monthly leaderboard (rolling 30 days)
// @route   GET /api/leaderboard/monthly
const getMonthly = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const users = await getWindowedLeaderboard(since);
  res.json({ success: true, since, users });
});

module.exports = { getGlobal, getByCountry, getFriends, getWeekly, getMonthly };
