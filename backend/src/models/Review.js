const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true
    },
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
    rating: {
      type: Number,
      required: [true, 'Please add a rating between 1 and 5'],
      min: 1,
      max: 5
    },
    ratingOwner: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    ratingDriver: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    reviewText: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Static method to calculate average rating of an equipment
ReviewSchema.statics.getAverageRating = async function (equipmentId) {
  const obj = await this.aggregate([
    {
      $match: { equipmentId: equipmentId }
    },
    {
      $group: {
        _id: '$equipmentId',
        averageRating: { $avg: '$rating' }
      }
    }
  ]);

  try {
    if (obj.length > 0) {
      await mongoose.model('Equipment').findByIdAndUpdate(equipmentId, {
        rating: Math.round(obj[0].averageRating * 10) / 10
      });
    } else {
      await mongoose.model('Equipment').findByIdAndUpdate(equipmentId, {
        rating: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
ReviewSchema.post('save', async function () {
  await this.constructor.getAverageRating(this.equipmentId);
});

module.exports = mongoose.model('Review', ReviewSchema);
