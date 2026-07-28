const User = require('../models/User');
const Word = require('../models/Word');
const Game = require('../models/Game');
const Achievement = require('../models/Achievement');
const StoreItem = require('../models/StoreItem');
const Theme = require('../models/Theme');
const asyncHandler = require('../utils/asyncHandler');

// ---------- Dashboard / Analytics ----------

// @desc    High-level counts for the admin dashboard
// @route   GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [userCount, gameCount, wordCount, gamesToday, activeToday] = await Promise.all([
    User.countDocuments(),
    Game.countDocuments(),
    Word.countDocuments(),
    Game.countDocuments({ createdAt: { $gte: new Date(new Date().toDateString()) } }),
    User.countDocuments({ updatedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
  ]);

  const winLossAgg = await Game.aggregate([
    { $match: { status: { $ne: 'in-progress' } } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    stats: { userCount, gameCount, wordCount, gamesToday, activeToday },
    winLoss: winLossAgg.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
  });
});

// ---------- Users ----------

// @desc    List/search/paginate users
// @route   GET /api/admin/users?search=&page=1&limit=20
const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const filter = req.query.search
    ? { $or: [{ username: new RegExp(req.query.search, 'i') }, { email: new RegExp(req.query.search, 'i') }] }
    : {};

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// @desc    Update a user (role, ban status, coins/xp grants)
// @route   PUT /api/admin/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const allowed = ['role', 'isBanned', 'coins', 'xp'];
  const updates = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, user: user.toSafeObject() });
});

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});

// ---------- Words ----------

// @desc    List words (filterable)
// @route   GET /api/admin/words?difficulty=&language=
const listWords = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.language) filter.language = req.query.language;
  const words = await Word.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json({ success: true, words });
});

// @desc    Add a single word
// @route   POST /api/admin/words
const createWord = asyncHandler(async (req, res) => {
  const { word, difficulty, category, language, frequency } = req.body;
  const lengthMap = { easy: 4, normal: 5, hard: 6, expert: 7 };
  const created = await Word.create({
    word: word.toLowerCase(),
    length: lengthMap[difficulty],
    difficulty,
    category,
    language,
    frequency,
  });
  res.status(201).json({ success: true, word: created });
});

// @desc    Bulk upload words
// @route   POST /api/admin/words/bulk  body: { words: [{word, difficulty, category, language}] }
const bulkUploadWords = asyncHandler(async (req, res) => {
  const { words } = req.body;
  if (!Array.isArray(words) || !words.length) {
    res.status(400);
    throw new Error('Provide a non-empty array of words');
  }
  const lengthMap = { easy: 4, normal: 5, hard: 6, expert: 7 };
  const docs = words.map((w) => ({
    word: w.word.toLowerCase(),
    length: lengthMap[w.difficulty] || w.word.length,
    difficulty: w.difficulty,
    category: w.category || 'general',
    language: w.language || 'en',
    frequency: w.frequency || 1,
  }));

  const result = await Word.insertMany(docs, { ordered: false }).catch((err) => {
    // insertMany with ordered:false still throws on bulk write errors;
    // surface a friendly summary instead of a raw MongoBulkWriteError.
    if (err.insertedDocs) return err.insertedDocs;
    throw err;
  });

  res.status(201).json({ success: true, insertedCount: result.length || 0 });
});

// @desc    Edit a word
// @route   PUT /api/admin/words/:id
const updateWord = asyncHandler(async (req, res) => {
  const word = await Word.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json({ success: true, word });
});

// @desc    Delete a word
// @route   DELETE /api/admin/words/:id
const deleteWord = asyncHandler(async (req, res) => {
  await Word.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Word deleted' });
});

// ---------- Achievements / Store / Themes (simple CRUD) ----------

const makeCrud = (Model, name) => ({
  list: asyncHandler(async (req, res) => {
    const docs = await Model.find().sort({ createdAt: -1 });
    res.json({ success: true, [name]: docs });
  }),
  create: asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body);
    res.status(201).json({ success: true, [name.slice(0, -1)]: doc });
  }),
  update: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) {
      res.status(404);
      throw new Error(`${name.slice(0, -1)} not found`);
    }
    res.json({ success: true, [name.slice(0, -1)]: doc });
  }),
  remove: asyncHandler(async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: `${name.slice(0, -1)} deleted` });
  }),
});

const achievementsCrud = makeCrud(Achievement, 'achievements');
const storeCrud = makeCrud(StoreItem, 'items');
const themesCrud = makeCrud(Theme, 'themes');

module.exports = {
  getDashboard,
  listUsers,
  updateUser,
  deleteUser,
  listWords,
  createWord,
  bulkUploadWords,
  updateWord,
  deleteWord,
  achievementsCrud,
  storeCrud,
  themesCrud,
};
