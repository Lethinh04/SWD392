const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

// Routes cho tất cả authenticated users
router.route('/')
  .get(protect, getProfile)
  .put(protect, updateProfile);

router.put('/change-password', protect, changePassword);

module.exports = router;
