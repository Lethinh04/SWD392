const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  facilityName: {
    type: String,
    required: [true, 'Vui lòng nhập tên tiện ích'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  icon: {
    type: String,
    default: null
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

module.exports = mongoose.model('Facility', facilitySchema);
