var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Trang Chủ | SportZone' });
});

/* GET login page. */
router.get('/login', function(req, res, next) {
  res.render('login', { title: 'Đăng Nhập | SportZone' });
});

/* GET register page. */
router.get('/register', function(req, res, next) {
  res.render('register', { title: 'Đăng Ký | SportZone' });
});

/* GET pitches list page. */
router.get('/pitches', function(req, res, next) {
  res.render('pitches', { title: 'Danh sách sân | SportZone' });
});

/* GET pitch detail page. */
router.get('/pitches/:id', function(req, res, next) {
  res.render('pitch-detail', { title: 'Chi tiết sân | SportZone', pitchId: req.params.id });
});

/* GET profile page. */
router.get('/profile', function(req, res, next) {
  res.render('profile', { title: 'Hồ sơ cá nhân | SportZone' });
});

/* GET booking history page. */
router.get('/bookings', function(req, res, next) {
  res.render('bookings', { title: 'Lịch sử đặt sân | SportZone' });
});

/* GET staff dashboard page. */
router.get('/staff-dashboard', function(req, res, next) {
  res.render('staff-dashboard', { title: 'Staff Dashboard | SportZone' });
});

/* GET admin dashboard page. */
router.get('/admin-dashboard', function(req, res, next) {
  res.render('admin-dashboard', { title: 'Admin Dashboard | SportZone' });
});

/* GET manage facilities page. */
router.get('/admin/manage-facilities', function(req, res, next) {
  res.render('manage-facility', { title: 'Quản lý Tiện ích | SportZone' });
});

module.exports = router;

