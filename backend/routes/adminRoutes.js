const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');
const admin = require('../controllers/adminController');

router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboard);

router.get('/users', admin.listUsers);
router.put('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);

router.get('/words', admin.listWords);
router.post('/words', admin.createWord);
router.post('/words/bulk', admin.bulkUploadWords);
router.put('/words/:id', admin.updateWord);
router.delete('/words/:id', admin.deleteWord);

router.get('/achievements', admin.achievementsCrud.list);
router.post('/achievements', admin.achievementsCrud.create);
router.put('/achievements/:id', admin.achievementsCrud.update);
router.delete('/achievements/:id', admin.achievementsCrud.remove);

router.get('/store', admin.storeCrud.list);
router.post('/store', admin.storeCrud.create);
router.put('/store/:id', admin.storeCrud.update);
router.delete('/store/:id', admin.storeCrud.remove);

router.get('/themes', admin.themesCrud.list);
router.post('/themes', admin.themesCrud.create);
router.put('/themes/:id', admin.themesCrud.update);
router.delete('/themes/:id', admin.themesCrud.remove);

module.exports = router;
