const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
  courtName: {
    type: String,
    required: [true, 'Vui lòng nhập tên sân'],
    trim: true,
    unique: true
  },
  courtType: {
    type: String,
    enum: ['5vs5', '7vs7', '11vs11'],
    required: [true, 'Vui lòng chọn loại sân']
  },
  description: {
    type: String,
    trim: true
  },
  facilities: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Facility'
  }],
  pricePerHour: {
    type: Number,
    required: [true, 'Vui lòng nhập giá thuê'],
    min: [0, 'Giá thuê phải lớn hơn 0']
  },
  location: {
    type: String,
    required: [true, 'Vui lòng nhập vị trí sân'],
    trim: true
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['available', 'maintenance', 'unavailable'],
    default: 'available'
  },
  openingHours: {
    start: {
      type: String,
      default: '06:00'
    },
    end: {
      type: String,
      default: '22:00'
    }
  },
  isActive: {
    type: Boolean,
    default: true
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

module.exports = mongoose.model('Court', courtSchema);
