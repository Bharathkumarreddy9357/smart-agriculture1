const mongoose = require('mongoose');

const EquipmentSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    name: {
      type: String,
      required: [true, 'Please add equipment name']
    },
    category: {
      type: String,
      enum: [
        'Tractor',
        'Rotavator',
        'Plough',
        'Cultivator',
        'Harvester',
        'Seed Drill',
        'Sprayer',
        'Thresher',
        'Trailer',
        'Paddy Transplanter',
        'Combine Harvester',
        'Excavator',
        'Water Pump',
        'Other'
      ],
      required: [true, 'Please specify a category']
    },
    brand: {
      type: String,
      required: [true, 'Please specify brand']
    },
    model: {
      type: String,
      required: [true, 'Please specify model']
    },
    description: {
      type: String,
      default: ''
    },
    images: {
      type: [String],
      default: []
    },
    pricePerHour: {
      type: Number,
      required: [true, 'Please add price per hour']
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Please add price per day']
    },
    location: {
      type: String,
      required: [true, 'Please add location address']
    },
    coordinates: {
      // [longitude, latitude]
      type: [Number],
      required: true,
      default: [0, 0]
    },
    serviceRadius: {
      type: Number, // in kilometers
      default: 50
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'maintenance', 'rented'],
      default: 'available'
    },
    features: {
      type: [String],
      default: []
    },
    supportedCrops: {
      type: [String],
      default: []
    },
    minimumLandSize: {
      type: Number, // in acres
      default: 0
    },
    maximumLandSize: {
      type: Number, // in acres
      default: 9999
    },
    fuelType: {
      type: String,
      default: 'Diesel'
    },
    year: {
      type: Number,
      default: new Date().getFullYear()
    },
    condition: {
      type: String,
      default: 'Excellent'
    },
    rating: {
      type: Number,
      default: 0
    },
    ratingStats: {
      totalReviews: { type: Number, default: 0 },
      star5: { type: Number, default: 0 },
      star4: { type: Number, default: 0 },
      star3: { type: Number, default: 0 },
      star2: { type: Number, default: 0 },
      star1: { type: Number, default: 0 }
    },
    totalBookings: {
      type: Number,
      default: 0
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved' // Set approved by default in development/seeding mode
    }
  },
  {
    timestamps: true
  }
);

EquipmentSchema.index({ coordinates: '2dsphere' });
EquipmentSchema.index({ category: 1 });
EquipmentSchema.index({ availabilityStatus: 1 });
EquipmentSchema.index({ approvalStatus: 1 });

module.exports = mongoose.model('Equipment', EquipmentSchema);
