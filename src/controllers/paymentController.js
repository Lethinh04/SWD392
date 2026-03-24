const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// @desc    Tạo payment
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res) => {
  try {
    const { booking, amount, paymentMethod, notes } = req.body;

    // Kiểm tra booking có tồn tại
    const bookingExists = await Booking.findById(booking);
    if (!bookingExists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Kiểm tra quyền thanh toán
    if (bookingExists.user.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thanh toán booking này'
      });
    }

    // Tạo payment
    const payment = await Payment.create({
      booking,
      user: req.user.id,
      amount,
      paymentMethod,
      notes
    });

    res.status(201).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Lấy danh sách payments
// @route   GET /api/payments
// @access  Private/Admin
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'booking',
        populate: { path: 'court' }
      })
      .populate('user', 'fullName email phone')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Lấy payments của user
// @route   GET /api/payments/my-payments
// @access  Private
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id })
      .populate({
        path: 'booking',
        populate: { path: 'court' }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Lấy chi tiết payment
// @route   GET /api/payments/:id
// @access  Private
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('booking')
      .populate('user');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy payment'
      });
    }

    // Kiểm tra quyền truy cập
    if (payment.user._id.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền truy cập'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cập nhật payment status
// @route   PUT /api/payments/:id
// @access  Private/Admin
exports.updatePayment = async (req, res) => {
  try {
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy payment'
      });
    }

    // Nếu payment completed, cập nhật paymentDate
    if (req.body.paymentStatus === 'completed' && payment.paymentStatus !== 'completed') {
      req.body.paymentDate = Date.now();
      
      // Cập nhật booking payment status
      await Booking.findByIdAndUpdate(payment.booking, {
        paymentStatus: 'paid'
      });
    }

    // Nếu refund, cập nhật refundDate
    if (req.body.paymentStatus === 'refunded') {
      req.body.refundDate = Date.now();
      req.body.refundAmount = req.body.refundAmount || payment.amount;
      
      // Cập nhật booking payment status
      await Booking.findByIdAndUpdate(payment.booking, {
        paymentStatus: 'refunded'
      });
    }

    payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
