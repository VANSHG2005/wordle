const path = require('path');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { getLevelProgress } = require('../utils/xpSystem');

// @desc    Get logged-in user's profile
// @route   GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user: user.toSafeObject(), levelProgress: getLevelProgress(user.xp) });
});

// @desc    Update profile fields (username, country, language, avatar url)
// @route   PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['username', 'country', 'language'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (updates.username) {
    const taken = await User.findOne({ username: updates.username, _id: { $ne: req.user._id } });
    if (taken) {
      res.status(400);
      throw new Error('That username is already taken');
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, user: user.toSafeObject() });
});

// @desc    Upload / update avatar image
// @route   PUT /api/users/avatar
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }
  const avatarPath = `/uploads/avatars/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: avatarPath }, { new: true });
  res.json({ success: true, user: user.toSafeObject() });
});

// @desc    Delete account permanently
// @route   DELETE /api/users/profile
const deleteAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  res.clearCookie('refreshToken', { path: '/api/auth' });
  res.json({ success: true, message: 'Account deleted' });
});

// @desc    Update cosmetic preferences (theme / tile skin / avatar frame)
// @route   PUT /api/users/cosmetics
const updateCosmetics = asyncHandler(async (req, res) => {
  const { activeTheme, activeTileSkin, activeAvatarFrame } = req.body;
  const user = await User.findById(req.user._id);

  if (activeTheme) user.activeTheme = activeTheme;
  if (activeTileSkin) {
    if (activeTileSkin !== 'classic' && !user.inventory.includes(activeTileSkin)) {
      res.status(403);
      throw new Error('You do not own that tile skin');
    }
    user.activeTileSkin = activeTileSkin;
  }
  if (activeAvatarFrame) {
    if (activeAvatarFrame !== 'none' && !user.inventory.includes(activeAvatarFrame)) {
      res.status(403);
      throw new Error('You do not own that avatar frame');
    }
    user.activeAvatarFrame = activeAvatarFrame;
  }

  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

module.exports = { getProfile, updateProfile, uploadAvatar, deleteAccount, updateCosmetics };
