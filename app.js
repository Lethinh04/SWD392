var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const cors = require('cors');
require('dotenv').config();

// Connect Database
const connectDatabase = require('./src/config/database');
connectDatabase();

// Web Routes
var indexRouter = require('./src/routes/index');
var usersWebRouter = require('./src/routes/usersWeb');

// API Routes
const authRoutes = require('./src/routes/auth');
const courtRoutes = require('./src/routes/courts');
const bookingRoutes = require('./src/routes/bookings');
const paymentRoutes = require('./src/routes/payments');
const facilityRoutes = require('./src/routes/facilities');
const userRoutes = require('./src/routes/users');
const staffRoutes = require('./src/routes/staff');
const profileRoutes = require('./src/routes/profile');
const revenueRoutes = require('./src/routes/revenue');
var app = express();

// CORS middleware
app.use(cors());

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Web Routes
app.use('/', indexRouter);
app.use('/users', usersWebRouter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/users', userRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/revenue', revenueRoutes);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
