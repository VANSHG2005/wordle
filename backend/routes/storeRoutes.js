const express = require('express');
const router = express.Router();
const { getStoreItems, purchaseItem } = require('../controllers/storeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getStoreItems);
router.post('/:key/purchase', purchaseItem);

module.exports = router;
