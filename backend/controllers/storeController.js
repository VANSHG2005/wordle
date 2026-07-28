const StoreItem = require('../models/StoreItem');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    List purchasable store items
// @route   GET /api/store
const getStoreItems = asyncHandler(async (req, res) => {
  const items = await StoreItem.find({ isActive: true }).sort({ type: 1, price: 1 });
  const owned = new Set(req.user.inventory);
  res.json({
    success: true,
    items: items.map((i) => ({ ...i.toObject(), owned: owned.has(i.key) })),
  });
});

// @desc    Purchase a store item with coins
// @route   POST /api/store/:key/purchase
const purchaseItem = asyncHandler(async (req, res) => {
  const item = await StoreItem.findOne({ key: req.params.key, isActive: true });
  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  const user = await User.findById(req.user._id);
  if (user.inventory.includes(item.key)) {
    res.status(400);
    throw new Error('You already own this item');
  }
  if (user.coins < item.price) {
    res.status(400);
    throw new Error('Not enough coins');
  }

  user.coins -= item.price;
  user.inventory.push(item.key);
  await user.save();

  res.json({ success: true, user: user.toSafeObject(), purchased: item.key });
});

module.exports = { getStoreItems, purchaseItem };
