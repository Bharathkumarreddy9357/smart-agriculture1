const mongoose = require('mongoose');

const FarmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    farmName: {
      type: String,
      default: ''
    },
    landSize: {
      type: Number,
      required: [true, 'Please add land size']
    },
    landUnit: {
      type: String,
      default: 'acres'
    },
    location: {
      type: String,
      required: [true, 'Please add farm location address']
    },
    coordinates: {
      // [longitude, latitude]
      type: [Number],
      default: [0, 0]
    },
    district: {
      type: String,
      default: ''
    },
    state: {
      type: String,
      default: ''
    },
    preferredCrops: {
      type: [String],
      default: []
    },
    soilType: {
      type: String,
      default: ''
    },
    irrigationType: {
      type: String,
      default: ''
    },
    farmDescription: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

FarmerProfileSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('FarmerProfile', FarmerProfileSchema);
