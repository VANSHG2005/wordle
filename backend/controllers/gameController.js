const Game = require('../models/Game');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { evaluateGuess, isWinningGuess, getDailyWord, getRandomWordAvoidingRecent } = require('../utils/wordEngine');
const { calculateXP, calculateCoins, getLevelFromXP } = require('../utils/xpSystem');
const { checkAchievements } = require('../utils/achievementEngine');
const { getWordPool } = require('../utils/wordPool');
const { analyzeGame } = require('../utils/guessAnalysis');

const DIFFICULTY_LENGTH = { easy: 4, normal: 5, hard: 6, expert: 7 };
const MODE_MAX_ATTEMPTS = { daily: 6, unlimited: 6, practice: 6, timed: 6, survival: 6, archive: 6, custom: 6 };
const TIMED_LIMITS = [60, 90, 120];
const ARCHIVE_DAYS_AVAILABLE = 60; // how far back the puzzle archive reaches
const RECENT_WORDS_TO_AVOID = 25; // how many past words per user/difficulty to exclude from re-selection

/**
 * Fetches the words this user was recently given for this mode family +
 * difficulty + language, so getRandomWordAvoidingRecent can skip them.
 * Only meaningful for the random (non-deterministic) modes - daily/archive
 * words are date-seeded on purpose and shouldn't be "varied" away from that.
 */
async function getRecentWords(userId, difficulty, language) {
  const recentGames = await Game.find({
    user: userId,
    difficulty,
    language,
    mode: { $in: ['unlimited', 'practice', 'timed', 'survival'] },
  })
    .sort({ createdAt: -1 })
    .limit(RECENT_WORDS_TO_AVOID)
    .select('+word')
    .lean();
  return recentGames.map((g) => g.word);
}

const pickWord = async (difficulty, language, mode, date, userId) => {
  const pool = await getWordPool(difficulty, language);
  if (mode === 'daily' || mode === 'archive') return getDailyWord(pool, date);
  const recentWords = userId ? await getRecentWords(userId, difficulty, language) : [];
  return getRandomWordAvoidingRecent(pool, recentWords);
};

// @desc    Start a new game
// @route   POST /api/games/start
// body: { mode, difficulty, timeLimitSeconds }
const startGame = asyncHandler(async (req, res) => {
  const { mode, difficulty = 'normal', timeLimitSeconds } = req.body;

  if (!['daily', 'unlimited', 'practice', 'timed', 'survival'].includes(mode)) {
    res.status(400);
    throw new Error('Invalid game mode');
  }
  if (!DIFFICULTY_LENGTH[difficulty]) {
    res.status(400);
    throw new Error('Invalid difficulty');
  }

  const user = await User.findById(req.user._id);

  if (mode === 'daily') {
    const today = new Date().toISOString().slice(0, 10);
    const lastPlayed = user.lastDailyPlayedAt ? user.lastDailyPlayedAt.toISOString().slice(0, 10) : null;
    if (lastPlayed === today) {
      const existing = await Game.findOne({
        user: user._id,
        mode: 'daily',
        createdAt: { $gte: new Date(today) },
      });
      res.status(409);
      return res.json({
        success: false,
        message: 'You already played today\'s daily word',
        existingGame: existing ? { id: existing._id, status: existing.status } : null,
      });
    }
  }

  const wordLength = mode === 'daily' ? 5 : DIFFICULTY_LENGTH[difficulty];
  const effectiveDifficulty = mode === 'daily' ? 'normal' : difficulty;
  const word = await pickWord(effectiveDifficulty, user.language, mode, new Date(), user._id);

  const game = await Game.create({
    user: user._id,
    mode,
    difficulty: effectiveDifficulty,
    language: user.language,
    wordLength,
    word,
    maxAttempts: MODE_MAX_ATTEMPTS[mode],
    timeLimitSeconds: mode === 'timed' ? (TIMED_LIMITS.includes(timeLimitSeconds) ? timeLimitSeconds : 60) : null,
  });

  if (mode === 'daily') {
    user.lastDailyPlayedAt = new Date();
    await user.save();
  }

  res.status(201).json({
    success: true,
    game: {
      id: game._id,
      mode: game.mode,
      difficulty: game.difficulty,
      wordLength: game.wordLength,
      maxAttempts: game.maxAttempts,
      timeLimitSeconds: game.timeLimitSeconds,
      startedAt: game.startedAt,
      guesses: [],
      status: game.status,
    },
  });
});

/**
 * Shared "end of game" logic: computes XP/coins, updates the user's
 * running stats and streak, checks for newly-unlocked achievements, and
 * persists both documents. Used by every path that can end a game
 * (normal win/loss, timeout forfeit) so stats stay consistent.
 */
async function completeGame(game, userId, won) {
  game.status = won ? 'won' : 'lost';
  game.completedAt = new Date();
  game.timeTakenSeconds = Math.round((game.completedAt - game.startedAt) / 1000);

  const attemptsUsed = game.guesses.length;
  const xpEarned = calculateXP({
    mode: game.mode,
    won,
    attemptsUsed,
    maxAttempts: game.maxAttempts,
    hintsUsed: game.hintsUsed,
  });
  const coinsEarned = calculateCoins({
    won,
    attemptsUsed,
    maxAttempts: game.maxAttempts,
    hintsUsed: game.hintsUsed,
  });
  game.xpEarned = xpEarned;
  game.coinsEarned = coinsEarned;

  const user = await User.findById(userId);
  // Archive rounds are practice-on-past-puzzles and intentionally don't
  // touch the live streak/games-played counters (otherwise players could
  // inflate their stats by replaying old daily words).
  const countsTowardStats = game.mode !== 'archive';

  if (countsTowardStats) {
    user.gamesPlayed += 1;
    if (won) {
      user.gamesWon += 1;
      user.currentStreak += 1;
      user.highestStreak = Math.max(user.highestStreak, user.currentStreak);
      user.totalGuesses += attemptsUsed;
      user.guessDistribution[attemptsUsed] = (user.guessDistribution[attemptsUsed] || 0) + 1;
      if (user.fastestWinSeconds == null || game.timeTakenSeconds < user.fastestWinSeconds) {
        user.fastestWinSeconds = game.timeTakenSeconds;
      }
    } else {
      user.currentStreak = 0;
    }
  }
  user.xp += xpEarned;
  user.coins += coinsEarned;
  user.level = getLevelFromXP(user.xp);

  const unlockedAchievements = checkAchievements({ user, game, alreadyOwned: user.badges });
  if (unlockedAchievements.length) {
    user.badges.push(...unlockedAchievements);
  }

  await Promise.all([user.save(), game.save()]);

  const statsUpdate = {
    gamesPlayed: user.gamesPlayed,
    gamesWon: user.gamesWon,
    winPercentage: user.winPercentage(),
    currentStreak: user.currentStreak,
    highestStreak: user.highestStreak,
    guessDistribution: user.guessDistribution,
    xp: user.xp,
    level: user.level,
    coins: user.coins,
  };

  return { unlockedAchievements, statsUpdate };
}

// @desc    Submit a guess for an in-progress game
// @route   POST /api/games/:id/guess
const submitGuess = asyncHandler(async (req, res) => {
  const { guess } = req.body;
  const game = await Game.findOne({ _id: req.params.id, user: req.user._id }).select('+word');

  if (!game) {
    res.status(404);
    throw new Error('Game not found');
  }
  if (game.status !== 'in-progress') {
    res.status(400);
    throw new Error('This game has already ended');
  }
  if (!guess || guess.length !== game.wordLength) {
    res.status(400);
    throw new Error(`Guess must be exactly ${game.wordLength} letters`);
  }
  if (game.guesses.length >= game.maxAttempts) {
    res.status(400);
    throw new Error('No attempts remaining');
  }

  const evaluation = evaluateGuess(guess, game.word);
  const won = isWinningGuess(evaluation);
  game.guesses.push({ guess: guess.toLowerCase(), result: evaluation });

  const gameOver = won || game.guesses.length >= game.maxAttempts;
  let statsUpdate = null;
  let unlockedAchievements = [];

  if (gameOver) {
    ({ unlockedAchievements, statsUpdate } = await completeGame(game, req.user._id, won));
  } else {
    await game.save();
  }

  res.json({
    success: true,
    result: evaluation,
    status: game.status,
    attemptsRemaining: game.maxAttempts - game.guesses.length,
    word: gameOver ? game.word : undefined, // only reveal the word once the game has ended
    xpEarned: gameOver ? game.xpEarned : undefined,
    coinsEarned: gameOver ? game.coinsEarned : undefined,
    unlockedAchievements,
    statsUpdate,
  });
});

// @desc    Force-end a game (e.g. a timed-mode countdown hitting zero, or
//          the player giving up). Always resolves as a loss.
// @route   POST /api/games/:id/forfeit
const forfeitGame = asyncHandler(async (req, res) => {
  const game = await Game.findOne({ _id: req.params.id, user: req.user._id }).select('+word');

  if (!game) {
    res.status(404);
    throw new Error('Game not found');
  }
  if (game.status !== 'in-progress') {
    return res.json({ success: true, status: game.status, word: game.word, alreadyEnded: true });
  }

  const { unlockedAchievements, statsUpdate } = await completeGame(game, req.user._id, false);

  res.json({
    success: true,
    status: game.status,
    word: game.word,
    xpEarned: game.xpEarned,
    coinsEarned: game.coinsEarned,
    unlockedAchievements,
    statsUpdate,
  });
});

// @desc    Check whether the user has already played today's daily word
// @route   GET /api/games/daily/status
const getDailyStatus = asyncHandler(async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const lastPlayed = req.user.lastDailyPlayedAt
    ? req.user.lastDailyPlayedAt.toISOString().slice(0, 10)
    : null;
  const playedToday = lastPlayed === today;

  let game = null;
  if (playedToday) {
    game = await Game.findOne({ user: req.user._id, mode: 'daily', createdAt: { $gte: new Date(today) } });
  }

  res.json({
    success: true,
    playedToday,
    game: game
      ? { id: game._id, status: game.status, guesses: game.guesses, wordLength: game.wordLength, maxAttempts: game.maxAttempts }
      : null,
  });
});

// @desc    List past daily-word dates available to replay.
// @route   GET /api/games/archive
const getArchiveDates = asyncHandler(async (req, res) => {
  const today = new Date();
  const dates = [];
  for (let i = 1; i <= ARCHIVE_DAYS_AVAILABLE; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }

  // Mark which of those the user has already completed, so the UI can
  // show a "solved" state instead of letting them replay it for extra XP.
  const played = await Game.find({
    user: req.user._id,
    mode: 'archive',
    archiveDate: { $in: dates },
    status: { $ne: 'in-progress' },
  }).select('archiveDate status').lean();
  const playedMap = new Map(played.map((g) => [g.archiveDate, g.status]));

  res.json({
    success: true,
    dates: dates.map((date) => ({ date, status: playedMap.get(date) || null })),
  });
});

// @desc    Start (or resume) an archive round for a specific past date.
// @route   POST /api/games/archive/start   body: { date: 'YYYY-MM-DD' }
const startArchiveGame = asyncHandler(async (req, res) => {
  const { date } = req.body;
  const today = new Date().toISOString().slice(0, 10);

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= today) {
    res.status(400);
    throw new Error('Provide a valid past date (YYYY-MM-DD)');
  }

  const existing = await Game.findOne({ user: req.user._id, mode: 'archive', archiveDate: date });
  if (existing) {
    if (existing.status !== 'in-progress') {
      res.status(409);
      return res.json({ success: false, message: 'You already attempted this archive puzzle', existingGame: { id: existing._id, status: existing.status } });
    }
    return res.json({
      success: true,
      game: {
        id: existing._id,
        mode: 'archive',
        difficulty: existing.difficulty,
        wordLength: existing.wordLength,
        maxAttempts: existing.maxAttempts,
        guesses: existing.guesses,
        status: existing.status,
        archiveDate: date,
      },
    });
  }

  const user = await User.findById(req.user._id);
  const word = await pickWord('normal', user.language, 'archive', new Date(date));

  const game = await Game.create({
    user: user._id,
    mode: 'archive',
    difficulty: 'normal',
    language: user.language,
    wordLength: 5,
    word,
    maxAttempts: MODE_MAX_ATTEMPTS.archive,
    archiveDate: date,
  });

  res.status(201).json({
    success: true,
    game: {
      id: game._id,
      mode: 'archive',
      difficulty: game.difficulty,
      wordLength: game.wordLength,
      maxAttempts: game.maxAttempts,
      guesses: [],
      status: game.status,
      archiveDate: date,
    },
  });
});

// @desc    WordleBot-style breakdown of a completed game's guesses.
// @route   GET /api/games/:id/analysis
const getGameAnalysis = asyncHandler(async (req, res) => {
  const game = await Game.findOne({ _id: req.params.id, user: req.user._id }).select('+word');
  if (!game) {
    res.status(404);
    throw new Error('Game not found');
  }
  if (game.status === 'in-progress') {
    res.status(400);
    throw new Error('Analysis is only available once the game has ended');
  }
  if (!game.guesses.length) {
    return res.json({ success: true, analysis: { perGuess: [], overallScore: 0, hintsUsed: game.hintsUsed } });
  }

  const wordPool = await getWordPool(game.difficulty, game.language || 'en');
  const analysis = analyzeGame({
    guesses: game.guesses,
    answer: game.word,
    wordPool,
    hintsUsed: game.hintsUsed,
  });

  res.json({ success: true, analysis });
});

// @desc    Get a game's current state (for resuming / polling)
// @route   GET /api/games/:id
const getGame = asyncHandler(async (req, res) => {
  const game = await Game.findOne({ _id: req.params.id, user: req.user._id });
  if (!game) {
    res.status(404);
    throw new Error('Game not found');
  }
  res.json({
    success: true,
    game: {
      id: game._id,
      mode: game.mode,
      difficulty: game.difficulty,
      wordLength: game.wordLength,
      maxAttempts: game.maxAttempts,
      guesses: game.guesses,
      status: game.status,
      hintsUsed: game.hintsUsed,
      timeLimitSeconds: game.timeLimitSeconds,
      startedAt: game.startedAt,
    },
  });
});

// @desc    Paginated match history
// @route   GET /api/games/history?page=1&limit=10&mode=daily
const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const filter = { user: req.user._id, status: { $ne: 'in-progress' } };
  if (req.query.mode) filter.mode = req.query.mode;

  const [games, total] = await Promise.all([
    Game.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Game.countDocuments(filter),
  ]);

  res.json({
    success: true,
    games,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// @desc    Aggregate stats + guess distribution for charts
// @route   GET /api/games/stats
const getStats = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const favoriteModeAgg = await Game.aggregate([
    { $match: { user: user._id } },
    { $group: { _id: '$mode', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 1 },
  ]);

  res.json({
    success: true,
    stats: {
      gamesPlayed: user.gamesPlayed,
      gamesWon: user.gamesWon,
      winPercentage: user.winPercentage(),
      currentStreak: user.currentStreak,
      highestStreak: user.highestStreak,
      averageGuesses: user.gamesWon ? +(user.totalGuesses / user.gamesWon).toFixed(2) : 0,
      guessDistribution: user.guessDistribution,
      fastestWinSeconds: user.fastestWinSeconds,
      xp: user.xp,
      level: user.level,
      coins: user.coins,
      favoriteMode: favoriteModeAgg[0]?._id || null,
    },
  });
});

module.exports = {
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
  completeGame,
  MODE_MAX_ATTEMPTS,
};
