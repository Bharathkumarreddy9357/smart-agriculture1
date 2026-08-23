const User = require('../models/User');
const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// @desc    Get Admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const farmers = await User.countDocuments({ role: 'farmer' });
    const owners = await User.countDocuments({ role: 'owner' });
    const drivers = await User.countDocuments({ role: 'driver' });
    
    const totalEquipment = await Equipment.countDocuments();
    const pendingEquipment = await Equipment.countDocuments({ approvalStatus: 'pending' });
    
    const totalBookings = await Booking.countDocuments();
    
    // Calculate total revenue from paid payments
    const payments = await Payment.find({ status: 'completed' });
    const revenue = payments.reduce((acc, curr) => acc + curr.amount, 0);

    // Group bookings by status for chart rendering
    const bookingStats = await Booking.aggregate([
      { $group: { _id: '$bookingStatus', count: { $sum: 1 } } }
    ]);

    // Group equipment by category
    const categoryStats = await Equipment.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          farmers,
          owners,
          drivers,
          totalEquipment,
          pendingEquipment,
          totalBookings,
          revenue
        },
        bookingStats,
        categoryStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsersList = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status (Active/Inactive)
// @route   PATCH /api/admin/users/:id/toggle
// @access  Private (Admin)
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User account is now ${user.isActive ? 'Active' : 'Inactive'}`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject equipment listing
// @route   PATCH /api/admin/equipment/:id/approve
// @access  Private (Admin)
exports.approveEquipment = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status' });
    }

    const eq = await Equipment.findById(req.params.id);
    if (!eq) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    eq.approvalStatus = status;
    await eq.save();

    res.json({
      success: true,
      message: `Equipment status updated to ${status}`,
      data: eq
    });
  } catch (error) {
    next(error);
  }
};
