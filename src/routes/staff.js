const express = require('express');
const router = express.Router();
const {
  // Booking Management
  getBookingSchedule,
  confirmCheckIn,
  confirmCheckOut,
  createDirectBooking,
  getBookingById,
  // Customer Management
  getCustomers,
  getCustomerById,
  // Payment Management
  getPayments,
  getPaymentById,
  // Profile Management
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

// Áp dụng middleware protect và authorize cho tất cả routes
router.use(protect);
router.use(authorize('staff', 'admin'));

// ==================== BOOKING ROUTES ====================
// UC-05: Manage Booking

// UC-05.1: View Booking Schedule
router.get('/bookings', getBookingSchedule);

// UC-05.2: Confirm Customer Check-in
router.put('/bookings/:id/check-in', confirmCheckIn);

// UC-05.3: Booking Directly
router.post('/bookings/direct', createDirectBooking);

// UC-05.4: Confirm Customer Check-out
router.put('/bookings/:id/check-out', confirmCheckOut);

// View booking details
router.get('/bookings/:id', getBookingById);

// ==================== CUSTOMER ROUTES ====================
// UC-06: Manage Customer

// UC-06.1: View customer list
router.get('/customers', getCustomers);

// UC-06.1: View customer detail
router.get('/customers/:id', getCustomerById);

// ==================== PAYMENT ROUTES ====================
// UC-07: Manage Payment

// UC-07.1: View payments list
router.get('/payments', getPayments);

// UC-07.2: View payment details
router.get('/payments/:id', getPaymentById);

// ==================== PROFILE ROUTES ====================
// UC-08: Manage Profile

// UC-08.1: View profile
router.get('/profile', getProfile);

// UC-08.2: Update profile
router.put('/profile', updateProfile);

// UC-08.3: Change password
router.put('/change-password', changePassword);

module.exports = router;
