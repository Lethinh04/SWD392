const Facility = require('../models/Facility');

// @desc    Lấy danh sách facilities
// @route   GET /api/facilities
// @access  Public
exports.getFacilities = async (req, res) => {
  try {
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
    const facility = await Facility.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy facility'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa facility thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
