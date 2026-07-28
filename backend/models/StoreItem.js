const mongoose = require('mongoose');

const storeItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['theme', 'keyboardSkin', 'tileSkin', 'animation', 'avatarFrame', 'profileBorder', 'victoryEffect'],
      required: true,
    },
    price: { type: Number, required: true },
    previewClass: { type: String, default: '' }, // CSS class/token used by the frontend to render a preview
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreItem', storeItemSchema);
