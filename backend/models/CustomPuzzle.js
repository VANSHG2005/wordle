const mongoose = require('mongoose');

const customPuzzleSchema = new mongoose.Schema(
  {
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    word: { type: String, required: true, lowercase: true, select: false }, // hidden until solved, same as Game.word
    wordLength: { type: Number, required: true },
    clue: { type: String, default: '', maxlength: 140 },
    code: { type: String, required: true, unique: true }, // short shareable code, e.g. "K7QX2P"
    language: { type: String, default: 'en' },
    playCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CustomPuzzle', customPuzzleSchema);
