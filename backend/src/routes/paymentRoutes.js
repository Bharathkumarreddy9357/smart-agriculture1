const express = require('express');
const router = express.Router();
const { processMockPayment, getPayments } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(processMockPayment)
  .get(getPayments);

module.exports = router;
