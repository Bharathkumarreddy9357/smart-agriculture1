const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    equipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Equipment',
      required: true
    },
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
    startDate: {
      type: Date,
      required: [true, 'Please specify start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please specify end date']
    },
    startTime: {
      type: String,
      required: [true, 'Please specify start time']
    },
    endTime: {
      type: String,
      required: [true, 'Please specify end time']
    },
    location: {
      type: String,
      default: ''
    },
    farmAddress: {
      type: String,
      required: [true, 'Please specify farm address']
    },
    cropType: {
      type: String,
      required: [true, 'Please specify crop type']
    },
    landSize: {
      type: Number,
      required: [true, 'Please specify land size']
    },
    totalAmount: {
      type: Number,
      required: [true, 'Please specify total amount']
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected', 'in-progress', 'completed', 'cancelled'],
      default: 'pending'
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

BookingSchema.index({ equipmentId: 1, startDate: 1, endDate: 1 });
BookingSchema.index({ farmerId: 1 });
BookingSchema.index({ ownerId: 1 });

module.exports = mongoose.model('Booking', BookingSchema);
