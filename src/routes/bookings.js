const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getBookingSchedule,
  confirmCheckIn,
  confirmCheckOut,
  createDirectBooking
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

// Routes cho tất cả users
router.route('/')
  .post(protect, createBooking)
  .get(protect, authorize('admin', 'staff'), getAllBookings);

router.get('/my-bookings', protect, getMyBookings);

// Staff routes
router.get('/schedule', protect, authorize('admin', 'staff'), getBookingSchedule);
router.post('/direct', protect, authorize('admin', 'staff'), createDirectBooking);

// Routes cho specific booking
router.route('/:id')
  .get(protect, getBookingById)
  .put(protect, authorize('admin'), updateBooking);

router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/check-in', protect, authorize('admin', 'staff'), confirmCheckIn);
router.put('/:id/check-out', protect, authorize('admin', 'staff'), confirmCheckOut);

module.exports = router;
