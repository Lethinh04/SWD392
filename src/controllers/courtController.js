const Court = require('../models/Court');

// @desc    Lấy danh sách tất cả sân
// @route   GET /api/courts
// @access  Public
exports.getCourts = async (req, res) => {
  try {
    // Tìm các sân có isActive: true hoặc không có trường isActive (dữ liệu import)
    const courts = await Court.find({ isActive: { $ne: false } }).populate('facilities');

    res.status(200).json({
      success: true,
      count: courts.length,
      data: courts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Lấy chi tiết sân
// @route   GET /api/courts/:id
// @access  Public
exports.getCourtById = async (req, res) => {
  try {
    const court = await Court.findById(req.params.id).populate('facilities');

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân'
      });
    }

    res.status(200).json({
      success: true,
      data: court
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Tạo sân mới
// @route   POST /api/courts
// @access  Private/Admin
exports.createCourt = async (req, res) => {
  try {
    const court = await Court.create(req.body);

    res.status(201).json({
      success: true,
      data: court
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cập nhật thông tin sân
// @route   PUT /api/courts/:id
// @access  Private/Admin
exports.updateCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân'
      });
    }

    res.status(200).json({
      success: true,
      data: court
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Xóa sân
// @route   DELETE /api/courts/:id
// @access  Private/Admin
exports.deleteCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sân'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa sân thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
