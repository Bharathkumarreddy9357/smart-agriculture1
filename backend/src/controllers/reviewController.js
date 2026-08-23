const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const Equipment = require('../models/Equipment');

// @desc    Add review for a booking
// @route   POST /api/reviews
// @access  Private (Farmer)
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, ratingOwner, ratingDriver, reviewText } = req.body;

    // Find booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify booking is completed
    if (booking.bookingStatus !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review equipment after the service is completed'
      });
    }

    // Verify farmer is the reviewer
    if (booking.farmerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this booking'
      });
    }

    // Prevent duplicate reviews for the same booking
    const reviewExists = await Review.findOne({ bookingId });
    if (reviewExists) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this booking'
      });
    }

    // Create review
    const review = await Review.create({
      bookingId,
      farmerId: req.user.id,
      equipmentId: booking.equipmentId,
      rating: parseFloat(rating),
      ratingOwner: ratingOwner ? parseFloat(ratingOwner) : null,
      ratingDriver: ratingDriver ? parseFloat(ratingDriver) : null,
      reviewText: reviewText || ''
    });

    // Notify Owner of Review
    await Notification.create({
      userId: booking.ownerId,
      title: 'New Review Received',
      message: `Farmer ${req.user.name} rated your equipment ${rating} stars.`,
      type: 'review',
      bookingId: booking._id
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for specific equipment
// @route   GET /api/reviews/:equipmentId
// @access  Public
exports.getEquipmentReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ equipmentId: req.params.equipmentId })
      .populate('farmerId', 'name profileImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews (for Admin / Owner dashboards)
// @route   GET /api/reviews
// @access  Private
exports.getAllReviews = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'owner') {
      query.equipmentId = { $in: await Equipment.find({ ownerId: req.user.id }).select('_id') };
    }

    const reviews = await Review.find(query)
      .populate('farmerId', 'name profileImage')
      .populate('equipmentId', 'name category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};
