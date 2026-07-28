const mongoose = require('mongoose');

const wordSchema = new mongoose.Schema(
  {
    word: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    length: {
      type: Number,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'normal', 'hard', 'expert'],
      required: true,
    },
    category: {
      type: String,
      default: 'general',
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'es', 'fr', 'de'],
      default: 'en',
    },
    frequency: {
      type: Number,
      default: 1, // 1 = common, higher = rarer; used for weighting selection
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

wordSchema.index({ word: 1, language: 1 }, { unique: true });
wordSchema.index({ difficulty: 1, language: 1, isActive: 1 });

module.exports = mongoose.model('Word', wordSchema);
