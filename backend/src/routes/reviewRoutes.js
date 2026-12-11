const express = require('express');
const router  = express.Router();
const upload  = require('../middleware/uploadMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createReview,
  getEquipmentReviews,
  getRatingStats,
  getAllReviews,
  updateReview,
  deleteReview,
  toggleHelpful,
  replyToReview,
  deleteReply
} = require('../controllers/reviewController');

// All reviews (admin / owner dashboard)
router.route('/')
  .get(protect, getAllReviews)
  .post(protect, upload.array('images', 5), createReview);

// Rating stats for one equipment (public)
router.get('/stats/:equipmentId', getRatingStats);

// Reviews for one equipment (public)
router.get('/equipment/:equipmentId', getEquipmentReviews);

// Edit / delete a single review
router.route('/:reviewId')
  .put(protect, upload.array('images', 5), updateReview)
  .delete(protect, deleteReview);

// Helpful vote
router.patch('/:reviewId/helpful', protect, toggleHelpful);

// Owner reply
router.route('/:reviewId/reply')
  .post(protect, authorize('owner'), replyToReview)
  .delete(protect, authorize('owner'), deleteReply);

module.exports = router;
