const express = require('express');
const router = express.Router();
const { register, login, getMe, getFarmerProfile, updateFarmerProfile, updateUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateUserProfile);
router.get('/farmer-profile', protect, getFarmerProfile);
router.put('/farmer-profile', protect, updateFarmerProfile);

module.exports = router;
