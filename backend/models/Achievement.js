const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // e.g. "first_win"
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'award' }, // lucide-react icon name
    criteriaType: { type: String, default: 'custom' },
    criteriaValue: { type: Number, default: 1 },
    xpReward: { type: Number, default: 20 },
    coinReward: { type: Number, default: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Achievement', achievementSchema);
