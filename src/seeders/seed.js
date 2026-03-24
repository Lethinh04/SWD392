const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');
const Court = require('../models/Court');
const Facility = require('../models/Facility');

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

const seedData = async () => {
  try {
    // Xóa dữ liệu cũ
    console.log('Đang xóa dữ liệu cũ...');
    await User.deleteMany({});
    await Court.deleteMany({});
    await Facility.deleteMany({});
    console.log('Đã xóa dữ liệu cũ!');

    // Tạo Admin
    console.log('Đang tạo Admin...');
    const admin = await User.create({
      username: 'admin',
      email: 'admin@quanlysanbong.com',
      password: 'admin123',
      fullName: 'Administrator',
      phone: '0900000000',
      address: 'Quận 1, TP.HCM',
      role: 'admin'
    });
    console.log('✓ Đã tạo Admin');

    // Tạo Staff
    console.log('Đang tạo Staff...');
    const staff = await User.create({
      username: 'staff01',
      email: 'staff01@quanlysanbong.com',
      password: 'staff123',
      fullName: 'Nhân Viên A',
      phone: '0911111111',
      address: 'Quận 3, TP.HCM',
      role: 'staff'
    });
    console.log('✓ Đã tạo Staff');

    // Tạo Customers
    console.log('Đang tạo Customers...');
    const customer1 = await User.create({
      username: 'customer01',
      email: 'customer01@gmail.com',
      password: '123456',
      fullName: 'Nguyễn Văn A',
      phone: '0912345678',
      address: '123 Đường ABC, Quận 1, TP.HCM'
    });

    const customer2 = await User.create({
      username: 'customer02',
      email: 'customer02@gmail.com',
      password: '123456',
      fullName: 'Trần Thị B',
      phone: '0923456789',
      address: '456 Đường XYZ, Quận 2, TP.HCM'
    });

    const customer3 = await User.create({
      username: 'customer03',
      email: 'customer03@gmail.com',
      password: '123456',
      fullName: 'Lê Văn C',
      phone: '0934567890',
      address: '789 Đường DEF, Quận 3, TP.HCM'
    });
    console.log('✓ Đã tạo 3 Customers');

    // Tạo Facilities
    console.log('Đang tạo Facilities...');
    const parking = await Facility.create({
      facilityName: 'Parking',
      description: 'Bãi đậu xe miễn phí',
      icon: '🅿️'
    });

    const wifi = await Facility.create({
      facilityName: 'WiFi',
      description: 'WiFi miễn phí tốc độ cao',
      icon: '📶'
    });

    const shower = await Facility.create({
      facilityName: 'Shower Room',
      description: 'Phòng tắm nước nóng',
      icon: '🚿'
    });

    const drinkCounter = await Facility.create({
      facilityName: 'Drink Counter',
      description: 'Quầy nước giải khát',
      icon: '🥤'
    });

    const locker = await Facility.create({
      facilityName: 'Locker Room',
      description: 'Phòng thay đồ có tủ khóa',
      icon: '🔐'
    });
    console.log('✓ Đã tạo 5 Facilities');

    // Tạo Courts
    console.log('Đang tạo Courts...');

    // Sân 5 người
    await Court.create({
      courtName: 'Sân Bóng 5 Người A',
      courtType: '5vs5',
      description: 'Sân bóng đá 5 người với cỏ nhân tạo chất lượng cao, đèn chiếu sáng hiện đại',
      facilities: [parking._id, wifi._id, shower._id, drinkCounter._id, locker._id],
      pricePerHour: 200000,
      location: 'Khu A - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800',
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '06:00',
        end: '22:00'
      }
    });

    await Court.create({
      courtName: 'Sân Bóng 5 Người B',
      courtType: '5vs5',
      description: 'Sân bóng 5 người tiêu chuẩn, khu vực thoáng mát',
      facilities: [parking._id, wifi._id, drinkCounter._id],
      pricePerHour: 180000,
      location: 'Khu B - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '06:00',
        end: '22:00'
      }
    });

    await Court.create({
      courtName: 'Sân Bóng 5 Người C',
      courtType: '5vs5',
      description: 'Sân bóng 5 người VIP có mái che',
      facilities: [parking._id, wifi._id, shower._id, drinkCounter._id, locker._id],
      pricePerHour: 250000,
      location: 'Khu C - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '06:00',
        end: '23:00'
      }
    });

    // Sân 7 người
    await Court.create({
      courtName: 'Sân Bóng 7 Người A',
      courtType: '7vs7',
      description: 'Sân bóng đá 7 người chuẩn thi đấu, cỏ nhân tạo thế hệ mới',
      facilities: [parking._id, wifi._id, shower._id, drinkCounter._id, locker._id],
      pricePerHour: 350000,
      location: 'Khu D - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '06:00',
        end: '22:00'
      }
    });

    await Court.create({
      courtName: 'Sân Bóng 7 Người B',
      courtType: '7vs7',
      description: 'Sân bóng 7 người view đẹp, thoáng mát',
      facilities: [parking._id, wifi._id, drinkCounter._id],
      pricePerHour: 320000,
      location: 'Khu E - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '06:00',
        end: '22:00'
      }
    });

    // Sân 11 người
    await Court.create({
      courtName: 'Sân Bóng 11 Người A',
      courtType: '11vs11',
      description: 'Sân bóng đá 11 người tiêu chuẩn FIFA, cỏ nhân tạo cao cấp nhất',
      facilities: [parking._id, wifi._id, shower._id, drinkCounter._id, locker._id],
      pricePerHour: 800000,
      location: 'Sân chính - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1589487391730-58f20eb2c308?w=800',
        'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '05:00',
        end: '23:00'
      }
    });

    await Court.create({
      courtName: 'Sân Bóng 11 Người B',
      courtType: '11vs11',
      description: 'Sân bóng 11 người có khán đài, thích hợp tổ chức giải đấu',
      facilities: [parking._id, wifi._id, shower._id, drinkCounter._id, locker._id],
      pricePerHour: 750000,
      location: 'Sân phụ - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [
        'https://images.unsplash.com/photo-1589487391730-58f20eb2c308?w=800'
      ],
      status: 'available',
      openingHours: {
        start: '05:00',
        end: '23:00'
      }
    });

    // Sân đang bảo trì
    await Court.create({
      courtName: 'Sân Bóng 5 Người D',
      courtType: '5vs5',
      description: 'Sân đang bảo trì, nâng cấp cỏ nhân tạo mới',
      facilities: [parking._id, wifi._id],
      pricePerHour: 200000,
      location: 'Khu F - 123 Đường Lê Văn Việt, Quận 9, TP.HCM',
      images: [],
      status: 'maintenance',
      openingHours: {
        start: '06:00',
        end: '22:00'
      }
    });

    console.log('✓ Đã tạo 8 Courts');

    console.log('\n========================================');
    console.log('✓ SEED DATA THÀNH CÔNG!');
    console.log('========================================');
    console.log('\nThông tin đăng nhập:');
    console.log('\n1. ADMIN:');
    console.log('   Email: admin@quanlysanbong.com');
    console.log('   Password: admin123');
    console.log('\n2. STAFF:');
    console.log('   Email: staff01@quanlysanbong.com');
    console.log('   Password: staff123');
    console.log('\n3. CUSTOMERS:');
    console.log('   Email: customer01@gmail.com | Password: 123456');
    console.log('   Email: customer02@gmail.com | Password: 123456');
    console.log('   Email: customer03@gmail.com | Password: 123456');
    console.log('\n4. FACILITIES: 5 tiện ích');
    console.log('5. COURTS: 8 sân bóng (7 available, 1 maintenance)');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi seed data:', error);
    process.exit(1);
  }
};

// Chạy seed
connectDatabase().then(() => {
  seedData();
});
