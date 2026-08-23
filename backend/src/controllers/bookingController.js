const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { checkBookingOverlap, combineDateAndTime } = require('../utils/bookingValidation');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (Farmer)
exports.createBooking = async (req, res, next) => {
  try {
    const {
      equipmentId,
      startDate,
      endDate,
      startTime,
      endTime,
      farmAddress,
      cropType,
      landSize,
      notes
    } = req.body;

    // Verify equipment exists
    const equipment = await Equipment.findById(equipmentId);
    if (!equipment) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    // Double Booking Prevention Check
    const isOverlapped = await checkBookingOverlap(
      equipmentId,
      startDate,
      endDate,
      startTime,
      endTime
    );

    if (isOverlapped) {
      return res.status(400).json({
        success: false,
        message: 'This equipment is already booked for the selected date and time range.'
      });
    }

    // Calculate total amount
    const start = combineDateAndTime(startDate, startTime);
    const end = combineDateAndTime(endDate, endTime);

    if (start >= end) {
      return res.status(400).json({
        success: false,
        message: 'End date/time must be after start date/time'
      });
    }

    const diffMs = end - start;
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    let totalAmount = 0;
    // If it spans across different days, charge per day. Otherwise, charge per hour.
    if (diffDays >= 1 && start.toDateString() !== end.toDateString()) {
      totalAmount = diffDays * equipment.pricePerDay;
    } else {
      totalAmount = Math.max(1, diffHours) * equipment.pricePerHour;
    }

    // Create booking
    const booking = await Booking.create({
      farmerId: req.user.id,
      equipmentId,
      ownerId: equipment.ownerId,
      driverId: equipment.driverId || null,
      startDate,
      endDate,
      startTime,
      endTime,
      farmAddress,
      cropType,
      landSize,
      totalAmount,
      bookingStatus: 'pending',
      paymentStatus: 'pending',
      notes: notes || ''
    });

    // Create notification for owner
    await Notification.create({
      userId: equipment.ownerId,
      title: 'New Booking Request',
      message: `Farmer ${req.user.name} has requested to book your equipment "${equipment.name}" for ${startDate}.`,
      type: 'booking',
      bookingId: booking._id
    });

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (based on role)
// @route   GET /api/bookings
// @access  Private
exports.getBookings = async (req, res, next) => {
  try {
    let query = {};

    // Filter by user role
    if (req.user.role === 'farmer') {
      query.farmerId = req.user.id;
    } else if (req.user.role === 'owner') {
      query.ownerId = req.user.id;
    } else if (req.user.role === 'driver') {
      query.driverId = req.user.id;
    }

    // If role is admin, query stays empty (sees all bookings)

    const bookings = await Booking.find(query)
      .populate('farmerId', 'name email phone profileImage')
      .populate('ownerId', 'name email phone profileImage')
      .populate('driverId', 'name email phone profileImage')
      .populate('equipmentId')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('farmerId', 'name email phone profileImage')
      .populate('ownerId', 'name email phone profileImage')
      .populate('driverId', 'name email phone profileImage')
      .populate('equipmentId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Authorization check: User must be farmer, owner, driver, or admin
    const isAuthorized =
      booking.farmerId._id.toString() === req.user.id ||
      booking.ownerId._id.toString() === req.user.id ||
      (booking.driverId && booking.driverId._id.toString() === req.user.id) ||
      req.user.role === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (accept, reject, on-the-way, start, complete, cancel)
// @route   PATCH /api/bookings/:id/status
// @access  Private
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status, driverId } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isFarmer = booking.farmerId.toString() === req.user.id;
    const isOwner = booking.ownerId.toString() === req.user.id;
    const isDriver = booking.driverId && booking.driverId.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Validate states
    if (status === 'confirmed' || status === 'rejected') {
      // Only owner or admin can confirm/reject
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Only owner can confirm or reject booking' });
      }
    }

    if (status === 'in-progress') {
      // Service start: only owner, driver or admin
      if (!isOwner && !isDriver && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Only owner or driver can start booking' });
      }
    }

    if (status === 'completed') {
      // Service complete: only owner, driver or admin
      if (!isOwner && !isDriver && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Only owner or driver can complete booking' });
      }
    }

    if (status === 'cancelled') {
      // Farmer can cancel if pending
      if (isFarmer) {
        if (booking.bookingStatus !== 'pending') {
          return res.status(400).json({ success: false, message: 'Cannot cancel booking that has already been confirmed/started' });
        }
      } else if (!isOwner && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
      }
    }

    // Set Driver
    if (driverId) {
      booking.driverId = driverId;
      // Notify driver
      await Notification.create({
        userId: driverId,
        title: 'New Job Assigned',
        message: `You have been assigned to job booking #${booking._id}`,
        type: 'booking',
        bookingId: booking._id
      });
    }

    // Check if we are changing bookingStatus to completed
    if (status === 'completed' && booking.bookingStatus !== 'completed') {
      // Increment bookings counter on Equipment
      await Equipment.findByIdAndUpdate(booking.equipmentId, {
        $inc: { totalBookings: 1 }
      });
    }

    booking.bookingStatus = status;
    await booking.save();

    // Create notifications for farmer
    let notifyTitle = 'Booking Status Update';
    let notifyMsg = `Your booking for equipment has been updated to ${status}.`;

    if (status === 'confirmed') {
      notifyTitle = 'Booking Confirmed';
      notifyMsg = 'Your booking request has been approved by the equipment owner.';
    } else if (status === 'rejected') {
      notifyTitle = 'Booking Rejected';
      notifyMsg = 'Your booking request was declined by the equipment owner.';
    } else if (status === 'in-progress') {
      notifyTitle = 'Service Started';
      notifyMsg = 'The equipment service has started at your farm.';
    } else if (status === 'completed') {
      notifyTitle = 'Booking Completed';
      notifyMsg = 'Your equipment rental service is complete. Please rate the service!';
    } else if (status === 'cancelled') {
      notifyTitle = 'Booking Cancelled';
      notifyMsg = `Booking has been cancelled.`;
    }

    // Notify farmer
    await Notification.create({
      userId: booking.farmerId,
      title: notifyTitle,
      message: notifyMsg,
      type: 'booking',
      bookingId: booking._id
    });

    // Notify owner (if farmer cancelled or admin updated)
    if (isFarmer || isAdmin) {
      await Notification.create({
        userId: booking.ownerId,
        title: notifyTitle,
        message: notifyMsg,
        type: 'booking',
        bookingId: booking._id
      });
    }

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
