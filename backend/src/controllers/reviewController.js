const Review   = require('../models/Review');
const Booking  = require('../models/Booking');
const Equipment = require('../models/Equipment');
const Notification = require('../models/Notification');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/reviews
// Create a new review (farmer only, after a completed booking)
// ─────────────────────────────────────────────────────────────────────────────
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, ratingOwner, ratingDriver, title, reviewText } = req.body;

    // 1. Booking must exist
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // 2. Booking must be completed
    if (booking.bookingStatus !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review equipment after the booking is completed'
      });
    }

    // 3. Only the farmer who made the booking can review
    if (booking.farmerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised to review this booking' });
    }

    // 4. Equipment owner cannot review their own equipment
    const equipment = await Equipment.findById(booking.equipmentId);
    if (equipment && equipment.ownerId.toString() === req.user.id) {
      return res.status(403).json({ success: false, message: 'You cannot review your own equipment' });
    }

    // 5. No duplicate reviews for same booking
    const existing = await Review.findOne({ bookingId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }

    // 6. Handle uploaded review images (multer attaches to req.files)
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    // 7. Create review
    const review = await Review.create({
      bookingId,
      farmerId: req.user.id,
      equipmentId: booking.equipmentId,
      rating:        parseFloat(rating),
      ratingOwner:   ratingOwner  ? parseFloat(ratingOwner)  : null,
      ratingDriver:  ratingDriver ? parseFloat(ratingDriver) : null,
      title:         title       || '',
      reviewText:    reviewText  || '',
      images,
      isVerifiedBooking: true
    });

    // 8. Notify owner
    await Notification.create({
      userId:    booking.ownerId,
      title:     'New Review Received',
      message:   `${req.user.name} rated your equipment ${rating} ⭐`,
      type:      'review',
      bookingId: booking._id
    });

    // Populate before returning
    const populated = await Review.findById(review._id)
      .populate('farmerId', 'name profileImage');

    res.status(201).json({ success: true, message: 'Review submitted successfully', data: populated });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews/equipment/:equipmentId
// Get all reviews for one equipment (public)
// ─────────────────────────────────────────────────────────────────────────────
exports.getEquipmentReviews = async (req, res, next) => {
  try {
    const { sort = 'newest', star } = req.query;

    const filter = { equipmentId: req.params.equipmentId, isDeleted: false };
    if (star) filter.rating = { $gte: parseInt(star), $lt: parseInt(star) + 1 };

    let sortOption = { createdAt: -1 };
    if (sort === 'highest')  sortOption = { rating: -1 };
    if (sort === 'lowest')   sortOption = { rating: 1 };
    if (sort === 'helpful')  sortOption = { $expr: { $size: '$helpfulVotes' } };
    if (sort === 'photos')   filter.images = { $exists: true, $not: { $size: 0 } };

    const reviews = await Review.find(filter)
      .populate('farmerId', 'name profileImage')
      .sort(sortOption)
      .lean();

    // Attach helpfulCount for convenience
    const result = reviews.map(r => ({
      ...r,
      helpfulCount:    (r.helpfulVotes    || []).length,
      notHelpfulCount: (r.notHelpfulVotes || []).length
    }));

    res.json({ success: true, count: result.length, data: result });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews/stats/:equipmentId
// Rating distribution stats for one equipment (public)
// ─────────────────────────────────────────────────────────────────────────────
exports.getRatingStats = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.equipmentId).select('rating ratingStats name');
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    res.json({ success: true, data: { rating: equipment.rating, ratingStats: equipment.ratingStats } });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews  (all — admin or owner scoped)
// ─────────────────────────────────────────────────────────────────────────────
exports.getAllReviews = async (req, res, next) => {
  try {
    let query = { isDeleted: false };
    if (req.user.role === 'owner') {
      const myEquipment = await Equipment.find({ ownerId: req.user.id }).select('_id');
      query.equipmentId = { $in: myEquipment.map(e => e._id) };
    }

    const reviews = await Review.find(query)
      .populate('farmerId',   'name profileImage')
      .populate('equipmentId','name category')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/reviews/:reviewId
// Edit own review (farmer only)
// ─────────────────────────────────────────────────────────────────────────────
exports.updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review || review.isDeleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    if (review.farmerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised to edit this review' });
    }

    const { rating, ratingOwner, ratingDriver, title, reviewText } = req.body;

    if (rating)      review.rating      = parseFloat(rating);
    if (ratingOwner) review.ratingOwner = parseFloat(ratingOwner);
    if (ratingDriver)review.ratingDriver= parseFloat(ratingDriver);
    if (title !== undefined)       review.title      = title;
    if (reviewText !== undefined)  review.reviewText = reviewText;

    // Handle new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => `/uploads/${f.filename}`);
      review.images = [...review.images, ...newImages];
    }

    await review.save();

    const populated = await Review.findById(review._id).populate('farmerId', 'name profileImage');
    res.json({ success: true, message: 'Review updated', data: populated });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/reviews/:reviewId
// Soft-delete own review (farmer) or admin
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review || review.isDeleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const isFarmerOwner = review.farmerId.toString() === req.user.id;
    const isAdmin       = req.user.role === 'admin';

    if (!isFarmerOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorised to delete this review' });
    }

    review.isDeleted = true;
    await review.save();

    // Recalculate stats after soft-delete
    await Review.updateEquipmentRatingStats(review.equipmentId);

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/reviews/:reviewId/helpful
// Toggle helpful / not-helpful vote
// ─────────────────────────────────────────────────────────────────────────────
exports.toggleHelpful = async (req, res, next) => {
  try {
    const { type = 'helpful' } = req.body; // 'helpful' | 'not_helpful'
    const review = await Review.findById(req.params.reviewId);
    if (!review || review.isDeleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Cannot vote on own review
    if (review.farmerId.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot vote on your own review' });
    }

    const userId = req.user.id;

    if (type === 'helpful') {
      const already = review.helpfulVotes.some(id => id.toString() === userId);
      if (already) {
        review.helpfulVotes = review.helpfulVotes.filter(id => id.toString() !== userId);
      } else {
        review.helpfulVotes.push(userId);
        // Remove from not-helpful if previously voted that way
        review.notHelpfulVotes = review.notHelpfulVotes.filter(id => id.toString() !== userId);
      }
    } else {
      const already = review.notHelpfulVotes.some(id => id.toString() === userId);
      if (already) {
        review.notHelpfulVotes = review.notHelpfulVotes.filter(id => id.toString() !== userId);
      } else {
        review.notHelpfulVotes.push(userId);
        review.helpfulVotes = review.helpfulVotes.filter(id => id.toString() !== userId);
      }
    }

    await review.save();

    res.json({
      success: true,
      helpfulCount:    review.helpfulVotes.length,
      notHelpfulCount: review.notHelpfulVotes.length,
      userVote: review.helpfulVotes.some(id => id.toString() === userId)    ? 'helpful'
              : review.notHelpfulVotes.some(id => id.toString() === userId) ? 'not_helpful'
              : null
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/reviews/:reviewId/reply
// Owner replies to a review
// ─────────────────────────────────────────────────────────────────────────────
exports.replyToReview = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Reply text is required' });
    }

    const review = await Review.findById(req.params.reviewId).populate('equipmentId', 'ownerId');
    if (!review || review.isDeleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Only the equipment owner can reply
    if (review.equipmentId.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the equipment owner can reply' });
    }

    review.ownerReply = { text: text.trim(), repliedAt: new Date() };
    await review.save();

    res.json({ success: true, message: 'Reply posted', data: review.ownerReply });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/reviews/:reviewId/reply
// Owner deletes their reply
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteReply = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId).populate('equipmentId', 'ownerId');
    if (!review || review.isDeleted) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.equipmentId.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }

    review.ownerReply = { text: '', repliedAt: null };
    await review.save();

    res.json({ success: true, message: 'Reply deleted' });
  } catch (error) {
    next(error);
  }
};
