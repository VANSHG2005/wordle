const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadAvatar, deleteAccount, updateCosmetics } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadAvatar: uploadAvatarMiddleware } = require('../config/multer');

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.delete('/profile', deleteAccount);
router.put('/avatar', uploadAvatarMiddleware.single('avatar'), uploadAvatar);
router.put('/cosmetics', updateCosmetics);

module.exports = router;
