const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');

const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected!');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const createAdmin = async () => {
  try {
    // Kiểm tra xem đã có admin chưa
    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      console.log('\n⚠️  Admin đã tồn tại!');
      console.log('Email:', existingAdmin.email);
      console.log('Username:', existingAdmin.username);
      console.log('\nNếu muốn tạo mới, hãy xóa admin cũ trước.\n');
      process.exit(0);
    }

    // Tạo admin mới
    console.log('Đang tạo Admin account...');
    const admin = await User.create({
      username: 'admin',
      email: 'admin@quanlysanbong.com',
      password: 'admin123',
      fullName: 'Administrator',
      phone: '0900000000',
      address: 'Quận 1, TP.HCM',
      role: 'admin'
    });

    console.log('\n========================================');
    console.log('✓ TẠO ADMIN THÀNH CÔNG!');
    console.log('========================================');
    console.log('\nThông tin đăng nhập Admin:');
    console.log('Email: admin@quanlysanbong.com');
    console.log('Password: admin123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi tạo admin:', error.message);
    process.exit(1);
  }
};

// Chạy
connectDatabase().then(() => {
  createAdmin();
});
