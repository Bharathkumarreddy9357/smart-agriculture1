const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

// @desc    Process mock payment
// @route   POST /api/payments
// @access  Private (Farmer)
exports.processMockPayment = async (req, res, next) => {
  try {
    const { bookingId, method = 'mock' } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if farmer owns this booking
    if (booking.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to make payment for this booking' });
    }

    // Simulate payment transaction
    const transactionId = 'TXN-' + Math.floor(Math.random() * 1000000000);
    
    // Create payment ledger record
    const payment = await Payment.create({
      bookingId,
      transactionId,
      amount: booking.totalAmount,
      method,
      status: 'completed'
    });

    // Update Booking status
    booking.paymentStatus = 'paid';
    // If the booking was pending, let's auto-confirm or keep pending approval based on business design
    // Let's keep it pending or automatically set it to confirmed
    await booking.save();

    // Notify Owner of payment
    await Notification.create({
      userId: booking.ownerId,
      title: 'Payment Received',
      message: `You have received a payment of ₹${booking.totalAmount} for booking #${booking._id}. (MOCK MODE)`,
      type: 'payment',
      bookingId: booking._id
    });

    res.json({
      success: true,
      message: 'Payment completed successfully (Mock Mode)',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (Admin/Owner/Farmer)
exports.getPayments = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'farmer') {
      // Find bookings belonging to farmer first
      const farmerBookings = await Booking.find({ farmerId: req.user.id }).select('_id');
      const bookingIds = farmerBookings.map((b) => b._id);
      query.bookingId = { $in: bookingIds };
    } else if (req.user.role === 'owner') {
      // Find bookings belonging to owner
      const ownerBookings = await Booking.find({ ownerId: req.user.id }).select('_id');
      const bookingIds = ownerBookings.map((b) => b._id);
      query.bookingId = { $in: bookingIds };
    }

    const payments = await Payment.find(query)
      .populate({
        path: 'bookingId',
        populate: [
          { path: 'farmerId', select: 'name email phone' },
          { path: 'equipmentId', select: 'name category' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};
