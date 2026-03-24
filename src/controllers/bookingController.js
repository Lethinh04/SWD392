const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User')
const ExcelJS = require('exceljs');

// @desc    Tạo booking mới
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { court, bookingDate, startTime, endTime, duration, totalPrice, notes } = req.body;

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
    const booking = await Booking.create({
      user: req.user.id,
      court,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      notes
    });

    res.status(201).json({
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

// @desc    Lấy danh sách booking của user
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('court')
      .sort('-createdAt');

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

// @desc    Lấy tất cả bookings (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'fullName email phone')
      .populate('court')
      .sort('-createdAt');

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

// @desc    Lấy chi tiết booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user')
      .populate('court');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Kiểm tra quyền truy cập
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền truy cập'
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

// @desc    Cập nhật booking
// @route   PUT /api/bookings/:id
// @access  Private/Admin
exports.updateBooking = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Nếu cập nhật thời gian, kiểm tra trùng lịch
    if (req.body.startTime || req.body.endTime) {
      const startTime = req.body.startTime || booking.startTime;
      const endTime = req.body.endTime || booking.endTime;
      const bookingDate = req.body.bookingDate || booking.bookingDate;

      const hasConflict = await Booking.checkConflict(
        booking.court,
        bookingDate,
        startTime,
        endTime,
        booking._id
      );

      if (hasConflict) {
        return res.status(400).json({
          success: false,
          message: 'Sân đã được đặt trong khung giờ này'
        });
      }
    }

    booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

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

// @desc    Hủy booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    // Kiểm tra quyền hủy
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền hủy booking này'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking đã được hủy trước đó'
      });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = Date.now();
    booking.cancelReason = req.body.cancelReason;
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Hủy booking thành công',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xem lịch đặt sân (Staff)
// @route   GET /api/bookings/schedule
// @access  Private/Staff/Admin
exports.getBookingSchedule = async (req, res) => {
  try {
    const { date, courtId } = req.query;

    const query = {
      status: { $nin: ['cancelled'] }
    };

    if (date) {
      query.bookingDate = new Date(date);
    }

    if (courtId) {
      query.court = courtId;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'fullName email phone')
      .populate('court')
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

// @desc    Confirm check-in (Staff)
// @route   PUT /api/bookings/:id/check-in
// @access  Private/Staff/Admin
exports.confirmCheckIn = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy booking'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking đã bị hủy'
      });
    }

    if (booking.checkInTime) {
      return res.status(400).json({
        success: false,
        message: 'Khách hàng đã check-in trước đó'
      });
    }

    booking.checkInTime = Date.now();
    booking.checkedInBy = req.user.id;
    booking.status = 'confirmed';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in thành công',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Confirm check-out (Staff)
// @route   PUT /api/bookings/:id/check-out
// @access  Private/Staff/Admin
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
        message: 'Khách hàng đã check-out trước đó'
      });
    }

    booking.checkOutTime = Date.now();
    booking.checkedOutBy = req.user.id;
    booking.status = 'completed';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-out thành công',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Đặt sân trực tiếp cho khách (Staff)
// @route   POST /api/bookings/direct
// @access  Private/Staff/Admin
exports.createDirectBooking = async (req, res) => {
  try {
    const {
      customerId,
      customerInfo,
      court,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      notes
    } = req.body;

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

    // Xác định user cho booking
    let userId = customerId;

    // Nếu không có customerId và có thông tin khách, tạo booking với notes
    if (!customerId && customerInfo) {
      // Tạo booking với thông tin khách hàng trong notes
      const bookingNotes = `Khách lẻ - ${customerInfo.fullName || 'Không rõ tên'} - ${customerInfo.phone || 'Không có SĐT'}\n${notes || ''}`;

      const booking = await Booking.create({
        user: req.user.id, // Tạm thời gán cho staff đặt
        court,
        bookingDate,
        startTime,
        endTime,
        duration,
        totalPrice,
        notes: bookingNotes,
        status: 'confirmed'
      });

      return res.status(201).json({
        success: true,
        message: 'Đặt sân trực tiếp thành công',
        data: booking
      });
    }

    // Nếu có customerId, kiểm tra customer tồn tại
    const User = require('../models/User');
    const customer = await User.findById(userId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy khách hàng'
      });
    }

    // Tạo booking
    const booking = await Booking.create({
      user: userId,
      court,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      notes,
      status: 'confirmed'
    });

    res.status(201).json({
      success: true,
      message: 'Đặt sân trực tiếp thành công',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const totalRevenue = await Booking.aggregate([
      { $group: { _id: null, total: { $sum: "$totalPrice" } } }
    ]);

    const totalCustomers = await User.countDocuments();
    const totalCourts = await Court.countDocuments();

    // Today bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayBookings = await Booking.countDocuments({
      bookingDate: { $gte: today }
    });

    res.json({
      totalBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      totalCustomers,
      totalCourts,
      todayBookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRevenueByMonth = async (req, res) => {
  try {
    const data = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: { $toDate: "$bookingDate" } },
            month: { $month: { $toDate: "$bookingDate" } }
          },
          revenue: { $sum: "$totalPrice" }
        }
      }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBookingReport = async (req, res) => {
  try {
    const { startDate, endDate, court } = req.query;

    let filter = {};

    if (startDate && endDate) {
      filter.bookingDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (court) {
      filter.court = court;
    }

    const bookings = await Booking.find(filter)
      .populate("court")
      .populate("user")
      .sort({ bookingDate: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.exportBookingReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let filter = {};
    if (startDate && endDate) {
      filter.bookingDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const bookings = await Booking.find(filter)
      .populate('court')
      .populate('user')
      .sort({ bookingDate: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Booking Report');

    // Header
    worksheet.columns = [
      { header: 'Ngày', key: 'date', width: 15 },
      { header: 'Sân', key: 'court', width: 20 },
      { header: 'Khách', key: 'customer', width: 25 },
      { header: 'Giờ', key: 'time', width: 20 },
      { header: 'Tiền (VND)', key: 'price', width: 15 },
      { header: 'Trạng thái', key: 'status', width: 15 }
    ];

    // Data
    bookings.forEach(b => {
      worksheet.addRow({
        date: new Date(b.bookingDate).toLocaleDateString('vi-VN'),
        court: b.court?.courtName || '',
        customer: b.user?.fullName || '',
        time: `${b.startTime} - ${b.endTime}`,
        price: b.totalPrice,
        status: b.status
      });
    });

    // Style header
    worksheet.getRow(1).font = { bold: true };

    // Response
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=booking-report.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};