const mongoose = require('mongoose');

const themeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // e.g. "cyberpunk"
    name: { type: String, required: true },
    colors: {
      background: String,
      surface: String,
      primary: String,
      accent: String,
      text: String,
      correct: String,
      present: String,
      absent: String,
    },
    isPremium: { type: Boolean, default: false },
    price: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Theme', themeSchema);
