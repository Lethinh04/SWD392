const express = require('express');
const router = express.Router();
const {
    getDashboardStats,
    getRevenueByMonth,
    getBookingReport,
    exportBookingReport
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, authorize('admin', 'staff'), getDashboardStats);
router.get('/month', protect, authorize('admin', 'staff'), getRevenueByMonth);
router.get('/bookings', protect, authorize('admin', 'staff'), getBookingReport);
router.get('/export', protect, authorize('admin', 'staff'), exportBookingReport);

module.exports = router;