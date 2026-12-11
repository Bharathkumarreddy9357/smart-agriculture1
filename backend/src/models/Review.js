const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true // one review per booking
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
    // ── Ratings ──────────────────────────────────────────────────────────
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
    // ── Review Content ────────────────────────────────────────────────────
    title: {
      type: String,
      default: '',
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    reviewText: {
      type: String,
      default: '',
      maxlength: [2000, 'Review cannot exceed 2000 characters']
    },
    images: {
      type: [String],
      default: []
    },
    // ── Verification ──────────────────────────────────────────────────────
    isVerifiedBooking: {
      type: Boolean,
      default: true // always true since we validate booking before creating
    },
    // ── Helpful Votes ─────────────────────────────────────────────────────
    helpfulVotes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: []
    },
    notHelpfulVotes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: []
    },
    // ── Owner Reply ───────────────────────────────────────────────────────
    ownerReply: {
      text: { type: String, default: '' },
      repliedAt: { type: Date, default: null }
    },
    // ── Soft delete ───────────────────────────────────────────────────────
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// ── Static: recalculate equipment rating stats ────────────────────────────────
ReviewSchema.statics.updateEquipmentRatingStats = async function (equipmentId) {
  const stats = await this.aggregate([
    { $match: { equipmentId: new mongoose.Types.ObjectId(equipmentId), isDeleted: false } },
    {
      $group: {
        _id: '$equipmentId',
        avgRating:   { $avg: '$rating' },
        totalReviews:{ $sum: 1 },
        star5: { $sum: { $cond: [{ $eq: [{ $round: ['$rating', 0] }, 5] }, 1, 0] } },
        star4: { $sum: { $cond: [{ $eq: [{ $round: ['$rating', 0] }, 4] }, 1, 0] } },
        star3: { $sum: { $cond: [{ $eq: [{ $round: ['$rating', 0] }, 3] }, 1, 0] } },
        star2: { $sum: { $cond: [{ $eq: [{ $round: ['$rating', 0] }, 2] }, 1, 0] } },
        star1: { $sum: { $cond: [{ $eq: [{ $round: ['$rating', 0] }, 1] }, 1, 0] } }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      const s = stats[0];
      await mongoose.model('Equipment').findByIdAndUpdate(equipmentId, {
        rating: Math.round(s.avgRating * 10) / 10,
        ratingStats: {
          totalReviews: s.totalReviews,
          star5: s.star5,
          star4: s.star4,
          star3: s.star3,
          star2: s.star2,
          star1: s.star1
        }
      });
    } else {
      await mongoose.model('Equipment').findByIdAndUpdate(equipmentId, {
        rating: 0,
        ratingStats: { totalReviews: 0, star5: 0, star4: 0, star3: 0, star2: 0, star1: 0 }
      });
    }
  } catch (err) {
    console.error('Rating stats update error:', err);
  }
};

// Trigger after save and after findOneAndUpdate
ReviewSchema.post('save', async function () {
  await this.constructor.updateEquipmentRatingStats(this.equipmentId);
});

ReviewSchema.post('findOneAndUpdate', async function (doc) {
  if (doc) await doc.constructor.updateEquipmentRatingStats(doc.equipmentId);
});

module.exports = mongoose.model('Review', ReviewSchema);
