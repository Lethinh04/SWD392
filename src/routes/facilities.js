const express = require('express');
const router = express.Router();
const {
  getFacilities,
  getAllFacilities,
  getFacility,
  createFacility,
  updateFacility,
  deleteFacility
} = require('../controllers/facilityController');
const { protect, authorize } = require('../middleware/auth');

// Admin-specific route - MUST come before parameterized routes
router.get('/admin/all', protect, authorize('admin'), getAllFacilities);

// Parameterized routes for /:id
router.route('/:id')
  .get(getFacility)
  .put(protect, authorize('admin'), updateFacility)
  .delete(protect, authorize('admin'), deleteFacility);

// Base routes
router.route('/')
  .get(getFacilities)
  .post(protect, authorize('admin'), createFacility);

module.exports = router;
