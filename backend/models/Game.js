const mongoose = require('mongoose');

const guessSchema = new mongoose.Schema(
  {
    guess: { type: String, required: true },
    result: [
      {
        letter: String,
        status: { type: String, enum: ['correct', 'present', 'absent'] },
      },
    ],
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: {
      type: String,
      enum: ['daily', 'unlimited', 'practice', 'timed', 'survival', 'archive', 'custom'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'normal', 'hard', 'expert'],
      default: 'normal',
    },
    language: {
      type: String,
      default: 'en',
    },
    customPuzzle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomPuzzle',
      default: null,
    },
    archiveDate: {
      type: String, // YYYY-MM-DD, only set for mode: 'archive'
      default: null,
    },
    wordLength: { type: Number, required: true },
    word: { type: String, required: true, select: false }, // never sent to client mid-game
    guesses: [guessSchema],
    maxAttempts: { type: Number, default: 6 },
    status: {
      type: String,
      enum: ['in-progress', 'won', 'lost'],
      default: 'in-progress',
    },
    hintsUsed: { type: Number, default: 0 },
    timeLimitSeconds: { type: Number, default: null }, // for timed mode
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    timeTakenSeconds: { type: Number, default: null },
    xpEarned: { type: Number, default: 0 },
    coinsEarned: { type: Number, default: 0 },
    survivalRound: { type: Number, default: 1 }, // only used in survival mode
  },
  { timestamps: true }
);

gameSchema.index({ user: 1, mode: 1, createdAt: -1 });

module.exports = mongoose.model('Game', gameSchema);
