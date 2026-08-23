const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gpcu');
    console.log('MongoDB Connected for Seeding...');

    // Clean all collections
    await User.deleteMany();
    await FarmerProfile.deleteMany();
    await Equipment.deleteMany();
    await Booking.deleteMany();
    await Payment.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Cleared existing data.');

    // 1. Create Demo Users
    const admin = await User.create({
      name: 'GPCU Admin',
      email: 'admin@gpcu.com',
      phone: '9999999991',
      password: 'Password123!',
      role: 'admin',
      location: 'Chennai Head Office',
      coordinates: [80.2707, 13.0827],
      isVerified: true
    });

    const farmer = await User.create({
      name: 'Ramesh Kumar',
      email: 'farmer@gpcu.com',
      phone: '9999999992',
      password: 'Password123!',
      role: 'farmer',
      location: 'Tiruvallur Rural',
      coordinates: [80.0000, 13.1500], // Tiruvallur region
      isVerified: true
    });

    const owner = await User.create({
      name: 'Balaji Agro Rentals',
      email: 'owner@gpcu.com',
      phone: '9999999993',
      password: 'Password123!',
      role: 'owner',
      location: 'Kanchipuram Outer',
      coordinates: [79.7022, 12.8342],
      isVerified: true
    });

    const driver = await User.create({
      name: 'Murugan Selvam',
      email: 'driver@gpcu.com',
      phone: '9999999994',
      password: 'Password123!',
      role: 'driver',
      location: 'Sriperumbudur Hub',
      coordinates: [79.9716, 12.9734],
      isVerified: true
    });

    console.log('Demo Users Seeded.');

    // 2. Create Farmer Profile
    const farmerProf = await FarmerProfile.create({
      userId: farmer._id,
      farmName: 'Kumar Organic Farms',
      landSize: 5,
      landUnit: 'acres',
      location: 'Tiruvallur Rural, Tamil Nadu',
      coordinates: [80.0000, 13.1500],
      district: 'Tiruvallur',
      state: 'Tamil Nadu',
      preferredCrops: ['Paddy', 'Sugarcane'],
      soilType: 'Alluvial',
      irrigationType: 'Borewell',
      farmDescription: 'Producing high-grade organic paddy.'
    });

    console.log('Farmer Profile Seeded.');

    // 3. Create Equipment Listings
    const eq1 = await Equipment.create({
      ownerId: owner._id,
      driverId: driver._id,
      name: 'John Deere 5050D Tractor',
      category: 'Tractor',
      brand: 'John Deere',
      model: '5050D',
      description: 'High horsepower utility tractor suitable for general cultivation, plowing, and hauling.',
      images: ['https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=800&q=80'],
      pricePerHour: 600,
      pricePerDay: 4500,
      location: 'Sriperumbudur Hub, Tamil Nadu',
      coordinates: [79.9716, 12.9734], // ~19 km from Tiruvallur
      serviceRadius: 50,
      availabilityStatus: 'available',
      features: ['50 HP', 'Dual Clutch', 'Power Steering'],
      supportedCrops: ['Paddy', 'Sugarcane', 'Groundnut', 'Cotton'],
      minimumLandSize: 1,
      maximumLandSize: 20,
      fuelType: 'Diesel',
      year: 2022,
      condition: 'Excellent',
      rating: 4.8,
      totalBookings: 12,
      approvalStatus: 'approved'
    });

    const eq2 = await Equipment.create({
      ownerId: owner._id,
      name: 'Mahindra Arjun Novo 605 Harvester',
      category: 'Combine Harvester',
      brand: 'Mahindra',
      model: 'Arjun Novo 605',
      description: 'Advanced combined harvester perfect for fast paddy and wheat harvesting.',
      images: ['https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80'],
      pricePerHour: 1500,
      pricePerDay: 12000,
      location: 'Tiruvallur Center, Tamil Nadu',
      coordinates: [79.9071, 13.1394], // ~10 km from Tiruvallur farm
      serviceRadius: 40,
      availabilityStatus: 'available',
      features: ['15-foot cutting width', 'AC Cabin', 'GPS Guided'],
      supportedCrops: ['Paddy', 'Wheat', 'Maize'],
      minimumLandSize: 4,
      maximumLandSize: 50,
      fuelType: 'Diesel',
      year: 2023,
      condition: 'Excellent',
      rating: 4.9,
      totalBookings: 18,
      approvalStatus: 'approved'
    });

    const eq3 = await Equipment.create({
      ownerId: owner._id,
      name: 'Swaraj Paddy Transplanter',
      category: 'Paddy Transplanter',
      brand: 'Swaraj',
      model: 'SPT-8',
      description: 'Speeds up paddy transplantation. Easy handling and precise spacing.',
      images: ['https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=800&q=80'],
      pricePerHour: 800,
      pricePerDay: 6000,
      location: 'Kanchipuram Hub, Tamil Nadu',
      coordinates: [79.7022, 12.8342], // ~45 km from Tiruvallur farm
      serviceRadius: 60,
      availabilityStatus: 'available',
      features: ['8-row planter', 'Diesel engine', 'Adjustable seedling depth'],
      supportedCrops: ['Paddy'],
      minimumLandSize: 2,
      maximumLandSize: 15,
      fuelType: 'Diesel',
      year: 2021,
      condition: 'Good',
      rating: 4.5,
      totalBookings: 6,
      approvalStatus: 'approved'
    });

    const eq4 = await Equipment.create({
      ownerId: owner._id,
      name: 'Massey Ferguson Rotavator',
      category: 'Rotavator',
      brand: 'Massey Ferguson',
      model: 'Rotavator 42',
      description: 'Used for soil preparation and seedbed preparation on medium to large farms.',
      images: ['https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80'],
      pricePerHour: 400,
      pricePerDay: 3000,
      location: 'Tiruvallur Rural Area, Tamil Nadu',
      coordinates: [79.9912, 13.1624], // ~1.5 km from Tiruvallur farm
      serviceRadius: 20,
      availabilityStatus: 'available',
      features: ['Multi-speed gearbox', 'Robust blades', 'Safety guard'],
      supportedCrops: ['Paddy', 'Sugarcane', 'Vegetables'],
      minimumLandSize: 0.5,
      maximumLandSize: 10,
      fuelType: 'Gear oil / PTO driven',
      year: 2022,
      condition: 'Excellent',
      rating: 0, // No ratings yet to demonstrate new listing rating scoring fallback
      totalBookings: 0,
      approvalStatus: 'approved'
    });

    const eq5 = await Equipment.create({
      ownerId: owner._id,
      name: 'Tata Hitachi Excavator',
      category: 'Excavator',
      brand: 'Tata Hitachi',
      model: 'Ex70',
      description: 'Heavy duty mini-excavator for pond digging, leveling, and farm construction.',
      images: ['https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80'],
      pricePerHour: 1800,
      pricePerDay: 15000,
      location: 'Vellore Outer, Tamil Nadu',
      coordinates: [79.1378, 12.9165], // ~98 km from Tiruvallur (outside radius)
      serviceRadius: 40,
      availabilityStatus: 'available',
      features: ['70 HP engine', 'Standard bucket size', 'Rubber crawlers'],
      supportedCrops: ['Infrastructure'],
      minimumLandSize: 1,
      maximumLandSize: 100,
      fuelType: 'Diesel',
      year: 2020,
      condition: 'Good',
      rating: 4.2,
      totalBookings: 4,
      approvalStatus: 'approved'
    });

    console.log('Equipment Seeded.');

    // 4. Create Bookings (1 completed, 1 pending)
    const booking1 = await Booking.create({
      farmerId: farmer._id,
      equipmentId: eq1._id,
      ownerId: owner._id,
      driverId: driver._id,
      startDate: new Date('2026-08-01'),
      endDate: new Date('2026-08-01'),
      startTime: '09:00',
      endTime: '13:00',
      location: 'Kumar Organic Farms, Tiruvallur',
      farmAddress: 'Tiruvallur Rural, Tamil Nadu',
      cropType: 'Paddy',
      landSize: 5,
      totalAmount: 2400, // 4 hours * 600
      paymentStatus: 'paid',
      bookingStatus: 'completed'
    });

    await Payment.create({
      bookingId: booking1._id,
      transactionId: 'TXN-SEED736284',
      amount: 2400,
      method: 'upi',
      status: 'completed'
    });

    await Review.create({
      bookingId: booking1._id,
      farmerId: farmer._id,
      equipmentId: eq1._id,
      rating: 5,
      ratingOwner: 5,
      ratingDriver: 5,
      reviewText: 'Excellent service! The tractor driver was on time and ploughed the field perfectly.'
    });

    const booking2 = await Booking.create({
      farmerId: farmer._id,
      equipmentId: eq2._id,
      ownerId: owner._id,
      startDate: new Date('2026-08-15'),
      endDate: new Date('2026-08-15'),
      startTime: '10:00',
      endTime: '18:00',
      location: 'Kumar Organic Farms, Tiruvallur',
      farmAddress: 'Tiruvallur Rural, Tamil Nadu',
      cropType: 'Paddy',
      landSize: 5,
      totalAmount: 12000, // 8 hours * 1500 (or flat 1 day)
      paymentStatus: 'pending',
      bookingStatus: 'pending'
    });

    console.log('Bookings, Payments, and Reviews Seeded.');

    // 5. Notifications
    await Notification.create({
      userId: owner._id,
      title: 'New Booking Request',
      message: 'Farmer Ramesh Kumar has requested to book your equipment Mahindra Arjun Novo 605 Harvester.',
      type: 'booking',
      bookingId: booking2._id
    });

    await Notification.create({
      userId: farmer._id,
      title: 'Booking Completed',
      message: 'Your service with John Deere 5050D Tractor is completed. Please rate the service.',
      type: 'booking',
      bookingId: booking1._id,
      isRead: true
    });

    console.log('Notifications Seeded.');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
