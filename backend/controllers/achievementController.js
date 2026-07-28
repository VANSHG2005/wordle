const Achievement = require('../models/Achievement');
const asyncHandler = require('../utils/asyncHandler');

// @desc    List all achievement definitions, with unlocked flag for the current user
// @route   GET /api/achievements
const getAllAchievements = asyncHandler(async (req, res) => {
  const achievements = await Achievement.find().sort({ createdAt: 1 });
  const owned = new Set(req.user.badges);
  res.json({
    success: true,
    achievements: achievements.map((a) => ({
      ...a.toObject(),
      unlocked: owned.has(a.key),
    })),
  });
});

module.exports = { getAllAchievements };
