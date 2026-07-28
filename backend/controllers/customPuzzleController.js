const crypto = require('crypto');
const CustomPuzzle = require('../models/CustomPuzzle');
const Game = require('../models/Game');
const asyncHandler = require('../utils/asyncHandler');

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L to avoid ambiguity
const CODE_LENGTH = 6;
const CUSTOM_MAX_ATTEMPTS = 6;
const LENGTH_TO_DIFFICULTY = { 4: 'easy', 5: 'normal', 6: 'hard', 7: 'expert' };

function generateCode() {
  let code = '';
  const bytes = crypto.randomBytes(CODE_LENGTH);
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

// @desc    Create a shareable custom puzzle.
// @route   POST /api/custom-puzzles   body: { word, clue? }
const createPuzzle = asyncHandler(async (req, res) => {
  const { word, clue = '' } = req.body;

  if (!word || !/^[a-zA-Z]{4,7}$/.test(word)) {
    res.status(400);
    throw new Error('Word must be 4-7 letters, no numbers or symbols');
  }

  let code;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateCode();
    // eslint-disable-next-line no-await-in-loop
    const exists = await CustomPuzzle.findOne({ code: candidate });
    if (!exists) {
      code = candidate;
      break;
    }
  }
  if (!code) {
    res.status(500);
    throw new Error('Could not generate a unique code, please try again');
  }

  const puzzle = await CustomPuzzle.create({
    creator: req.user._id,
    word: word.toLowerCase(),
    wordLength: word.length,
    clue: clue.slice(0, 140),
    code,
    language: req.user.language,
  });

  res.status(201).json({
    success: true,
    puzzle: {
      code: puzzle.code,
      wordLength: puzzle.wordLength,
      clue: puzzle.clue,
      createdAt: puzzle.createdAt,
    },
  });
});

// @desc    Look up a puzzle's metadata by its share code (word is never included)
// @route   GET /api/custom-puzzles/:code
const getPuzzleMeta = asyncHandler(async (req, res) => {
  const puzzle = await CustomPuzzle.findOne({ code: req.params.code.toUpperCase(), isActive: true }).populate('creator', 'username avatar');
  if (!puzzle) {
    res.status(404);
    throw new Error('Puzzle not found - check the code and try again');
  }
  res.json({
    success: true,
    puzzle: {
      code: puzzle.code,
      wordLength: puzzle.wordLength,
      clue: puzzle.clue,
      playCount: puzzle.playCount,
      creator: puzzle.creator ? { username: puzzle.creator.username, avatar: puzzle.creator.avatar } : null,
    },
  });
});

// @desc    Start a round on a shared puzzle. Open to any logged-in user
//          Anyone with an account can create or play one - this makes it
//          a shared link is free" pattern).
// @route   POST /api/custom-puzzles/:code/start
const startPuzzleGame = asyncHandler(async (req, res) => {
  const puzzle = await CustomPuzzle.findOne({ code: req.params.code.toUpperCase(), isActive: true }).select('+word');
  if (!puzzle) {
    res.status(404);
    throw new Error('Puzzle not found - check the code and try again');
  }

  const game = await Game.create({
    user: req.user._id,
    mode: 'custom',
    difficulty: LENGTH_TO_DIFFICULTY[puzzle.wordLength] || 'normal',
    language: puzzle.language,
    wordLength: puzzle.wordLength,
    word: puzzle.word,
    maxAttempts: CUSTOM_MAX_ATTEMPTS,
    customPuzzle: puzzle._id,
  });

  puzzle.playCount += 1;
  await puzzle.save();

  res.status(201).json({
    success: true,
    game: {
      id: game._id,
      mode: 'custom',
      difficulty: game.difficulty,
      wordLength: game.wordLength,
      maxAttempts: game.maxAttempts,
      guesses: [],
      status: game.status,
      clue: puzzle.clue,
      puzzleCode: puzzle.code,
    },
  });
});

// @desc    List puzzles the current user has created.
// @route   GET /api/custom-puzzles/mine
const getMyPuzzles = asyncHandler(async (req, res) => {
  const puzzles = await CustomPuzzle.find({ creator: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, puzzles });
});

module.exports = { createPuzzle, getPuzzleMeta, startPuzzleGame, getMyPuzzles };
