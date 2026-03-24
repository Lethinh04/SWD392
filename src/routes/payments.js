const express = require('express');
const router = express.Router();
const {
  createPayment,
  getAllPayments,
  getMyPayments,
  getPaymentById,
  updatePayment
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, createPayment)
  .get(protect, authorize('admin', 'staff'), getAllPayments);

router.get('/my-payments', protect, getMyPayments);

router.route('/:id')
  .get(protect, getPaymentById)
  .put(protect, authorize('admin', 'staff'), updatePayment);

module.exports = router;
