const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User');
const Payment = require('../models/Payment');
const bcrypt = require('bcryptjs');

// ==================== BOOKING MANAGEMENT ====================

// @desc    Xem lịch đặt sân (View Booking Schedule)
// @route   GET /api/staff/bookings
// @access  Private/Staff
exports.getBookingSchedule = async (req, res) => {
  try {
    const { date, status, courtId } = req.query;
    let query = {};

    // Filter theo ngày
    if (date) {
      const searchDate = new Date(date);
      query.bookingDate = {
        $gte: new Date(searchDate.setHours(0, 0, 0, 0)),
        $lt: new Date(searchDate.setHours(23, 59, 59, 999))
      };
    }

    // Filter theo status
    if (status) {
      query.status = status;
    }

    // Filter theo sân
    if (courtId) {
      query.court = courtId;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'fullName email phone')
      .populate('court', 'name courtType')
      .populate('checkedInBy', 'fullName')
      .populate('checkedOutBy', 'fullName')
      .sort('bookingDate startTime');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xác nhận khách hàng check-in (Confirm Customer Check-in)
// @route   PUT /api/staff/bookings/:id/check-in
// @access  Private/Staff
exports.confirmCheckIn = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Kiểm tra trạng thái booking
    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Không thể check-in booking đã bị hủy'
      });
    }

    if (booking.checkInTime) {
      return res.status(400).json({
        success: false,
        message: 'Khách hàng đã check-in rồi'
      });
    }

    // Cập nhật check-in
    booking.checkInTime = new Date();
    booking.checkedInBy = req.user.id;
    booking.status = 'confirmed';
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('user', 'fullName email phone')
      .populate('court', 'name courtType')
      .populate('checkedInBy', 'fullName');

    res.status(200).json({
      success: true,
      message: 'Check-in thành công',
      data: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xác nhận khách hàng check-out (Confirm Customer Check-out)
// @route   PUT /api/staff/bookings/:id/check-out
// @access  Private/Staff
exports.confirmCheckOut = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    if (!booking.checkInTime) {
      return res.status(400).json({
        success: false,
        message: 'Khách hàng chưa check-in'
      });
    }

    if (booking.checkOutTime) {
      return res.status(400).json({
        success: false,
        message: 'Khách hàng đã check-out rồi'
      });
    }

    // Cập nhật check-out
    booking.checkOutTime = new Date();
    booking.checkedOutBy = req.user.id;
    booking.status = 'completed';
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('user', 'fullName email phone')
      .populate('court', 'name courtType')
      .populate('checkedInBy', 'fullName')
      .populate('checkedOutBy', 'fullName');

    res.status(200).json({
      success: true,
      message: 'Check-out thành công',
      data: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Đặt sân trực tiếp (Booking Directly)
// @route   POST /api/staff/bookings/direct
// @access  Private/Staff
exports.createDirectBooking = async (req, res) => {
  try {
    const {
      userId,
      court,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      notes,
      autoCheckIn
    } = req.body;

    // Kiểm tra user tồn tại
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng'
      });
    }

    // Kiểm tra sân có tồn tại
    const courtExists = await Court.findById(court);
    if (!courtExists) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân'
      });
    }

    // Kiểm tra trùng lịch
    const hasConflict = await Booking.checkConflict(court, bookingDate, startTime, endTime);
    if (hasConflict) {
      return res.status(400).json({
        success: false,
        message: 'Sân đã được đặt trong khung giờ này'
      });
    }

    // Tạo booking
    const bookingData = {
      user: userId,
      court,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      notes,
      status: 'confirmed'
    };

    // Nếu yêu cầu tự động check-in
    if (autoCheckIn) {
      bookingData.checkInTime = new Date();
      bookingData.checkedInBy = req.user.id;
    }

    const booking = await Booking.create(bookingData);

    const populatedBooking = await Booking.findById(booking._id)
      .populate('user', 'fullName email phone')
      .populate('court', 'name courtType')
      .populate('checkedInBy', 'fullName');

    res.status(201).json({
      success: true,
      message: 'Đặt sân trực tiếp thành công',
      data: populatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xem chi tiết booking
// @route   GET /api/staff/bookings/:id
// @access  Private/Staff
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'fullName email phone address')
      .populate('court')
      .populate('checkedInBy', 'fullName')
      .populate('checkedOutBy', 'fullName');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==================== CUSTOMER MANAGEMENT ====================

// @desc    Xem danh sách khách hàng (View Customer List)
// @route   GET /api/staff/customers
// @access  Private/Staff
exports.getCustomers = async (req, res) => {
  try {
    const { search, isActive } = req.query;
    let query = { role: 'customer' };

    // Search by name, email, or phone
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const customers = await User.find(query)
      .select('-password')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xem chi tiết khách hàng (View Customer Detail)
// @route   GET /api/staff/customers/:id
// @access  Private/Staff
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await User.findById(req.params.id).select('-password');

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng'
      });
    }

    // Lấy lịch sử booking của khách hàng
    const bookings = await Booking.find({ user: req.params.id })
      .populate('court', 'name courtType')
      .sort('-bookingDate')
      .limit(10);

    // Thống kê
    const totalBookings = await Booking.countDocuments({ user: req.params.id });
    const completedBookings = await Booking.countDocuments({
      user: req.params.id,
      status: 'completed'
    });
    const cancelledBookings = await Booking.countDocuments({
      user: req.params.id,
      status: 'cancelled'
    });

    res.status(200).json({
      success: true,
      data: {
        customer,
        recentBookings: bookings,
        statistics: {
          total: totalBookings,
          completed: completedBookings,
          cancelled: cancelledBookings
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==================== PAYMENT MANAGEMENT ====================

// @desc    Xem danh sách thanh toán (View Payments List)
// @route   GET /api/staff/payments
// @access  Private/Staff
exports.getPayments = async (req, res) => {
  try {
    const { status, method, startDate, endDate } = req.query;
    let query = {};

    // Filter by payment status
    if (status) {
      query.paymentStatus = status;
    }

    // Filter by payment method
    if (method) {
      query.paymentMethod = method;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    const payments = await Payment.find(query)
      .populate('booking')
      .populate('user', 'fullName email phone')
      .sort('-createdAt');

    // Tính tổng doanh thu
    const totalRevenue = await Payment.aggregate([
      { $match: { paymentStatus: 'completed', ...query } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.status(200).json({
      success: true,
      count: payments.length,
      totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xem chi tiết thanh toán (View Payment Details)
// @route   GET /api/staff/payments/:id
// @access  Private/Staff
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'booking',
        populate: {
          path: 'court',
          select: 'name courtType'
        }
      })
      .populate('user', 'fullName email phone address');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thanh toán'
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

// ==================== PROFILE MANAGEMENT ====================

// @desc    Xem profile của staff (View Profile)
// @route   GET /api/staff/profile
// @access  Private/Staff
exports.getProfile = async (req, res) => {
  try {
    const staff = await User.findById(req.user.id).select('-password');

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin staff'
      });
    }

    res.status(200).json({
      success: true,
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cập nhật profile của staff (Update Profile)
// @route   PUT /api/staff/profile
// @access  Private/Staff
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, phone, address, avatar } = req.body;

    const fieldsToUpdate = {};
    if (fullName) fieldsToUpdate.fullName = fullName;
    if (phone) fieldsToUpdate.phone = phone;
    if (address) fieldsToUpdate.address = address;
    if (avatar) fieldsToUpdate.avatar = avatar;

    const staff = await User.findByIdAndUpdate(
      req.user.id,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin staff'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật profile thành công',
      data: staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Đổi mật khẩu (Change Password)
// @route   PUT /api/staff/change-password
// @access  Private/Staff
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin'
      });
    }

    // Lấy staff với password
    const staff = await User.findById(req.user.id).select('+password');

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin staff'
      });
    }

    // Kiểm tra mật khẩu hiện tại
    const isMatch = await staff.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Mật khẩu hiện tại không đúng'
      });
    }

    // Cập nhật mật khẩu mới
    staff.password = newPassword;
    await staff.save();

    res.status(200).json({
      success: true,
      message: 'Đổi mật khẩu thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
