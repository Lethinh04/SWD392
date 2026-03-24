const Facility = require('../models/Facility');

// @desc    Lấy danh sách facilities
// @route   GET /api/facilities
// @access  Public
exports.getFacilities = async (req, res) => {
  try {
    console.log('=== PUBLIC ENDPOINT: GET /api/facilities ===');
    const facilities = await Facility.find({ isActive: true });

    res.status(200).json({
      success: true,
      count: facilities.length,
      data: facilities
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Lấy danh sách tất cả facilities (cho Admin)
// @route   GET /api/facilities/admin/all
// @access  Private/Admin
exports.getAllFacilities = async (req, res) => {
  try {
    console.log('Get all facilities request - User:', req.user ? req.user._id : 'No user');
    
    const facilities = await Facility.find().sort({ createdAt: -1 });
    
    console.log('Found facilities:', facilities.length);

    res.status(200).json({
      success: true,
      count: facilities.length,
      data: facilities
    });
  } catch (error) {
    console.error('Error getting all facilities:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách tiện ích: ' + error.message
    });
  }
};

// @desc    Lấy chi tiết facility
// @route   GET /api/facilities/:id
// @access  Public
exports.getFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy facility'
      });
    }

    res.status(200).json({
      success: true,
      data: facility
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Tạo facility mới
// @route   POST /api/facilities
// @access  Private/Admin
exports.createFacility = async (req, res) => {
  try {
    const facility = await Facility.create(req.body);

    res.status(201).json({
      success: true,
      data: facility
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cập nhật facility
// @route   PUT /api/facilities/:id
// @access  Private/Admin
exports.updateFacility = async (req, res) => {
  try {
    const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy facility'
      });
    }

    res.status(200).json({
      success: true,
      data: facility
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xóa facility
// @route   DELETE /api/facilities/:id
// @access  Private/Admin
exports.deleteFacility = async (req, res) => {
  try {
    console.log('Delete request received for facility ID:', req.params.id);
    console.log('User:', req.user ? req.user._id : 'No user');
    
    const facility = await Facility.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!facility) {
      console.log('Facility not found:', req.params.id);
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy facility'
      });
    }

    console.log('Facility deleted successfully:', facility._id);
    res.status(200).json({
      success: true,
      message: 'Xóa facility thành công',
      data: facility
    });
  } catch (error) {
    console.error('Error deleting facility:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa facility: ' + error.message
    });
  }
};
