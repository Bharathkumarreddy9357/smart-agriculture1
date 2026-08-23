const express = require('express');
const router = express.Router();
const { createReview, getEquipmentReviews, getAllReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createReview)
  .get(protect, getAllReviews);

router.route('/:equipmentId')
  .get(getEquipmentReviews);

module.exports = router;
