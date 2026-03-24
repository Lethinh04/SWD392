const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Vui lòng đăng nhập để đặt sân']
  },
  court: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Court',
    required: [true, 'Vui lòng chọn sân']
  },
  bookingDate: {
    type: Date,
    required: [true, 'Vui lòng chọn ngày đặt sân']
  },
  startTime: {
    type: String,
    required: [true, 'Vui lòng chọn giờ bắt đầu'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Giờ không hợp lệ (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'Vui lòng chọn giờ kết thúc'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Giờ không hợp lệ (HH:MM)']
  },
  duration: {
    type: Number,
    required: true,
    min: [1, 'Thời gian đặt tối thiểu 1 giờ']
  },
  totalPrice: {
    type: Number,
    required: true,
    min: [0, 'Giá phải lớn hơn 0']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'unpaid'
  },
  notes: {
    type: String,
    trim: true
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },
  checkedInBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  checkedOutBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },
  cancelReason: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index để kiểm tra trùng lịch đặt sân
bookingSchema.index({ court: 1, bookingDate: 1, startTime: 1 });

// Phương thức kiểm tra trùng lịch
bookingSchema.statics.checkConflict = async function(courtId, bookingDate, startTime, endTime, excludeBookingId = null) {
  const query = {
    court: courtId,
    bookingDate: bookingDate,
    status: { $nin: ['cancelled'] },
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
    ]
  };
  
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  
  const conflict = await this.findOne(query);
  return conflict !== null;
};

module.exports = mongoose.model('Booking', bookingSchema);
