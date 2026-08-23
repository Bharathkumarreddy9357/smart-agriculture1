const Booking = require('../models/Booking');

/**
 * Reconstructs a full Date object from a date representation and a time string "HH:MM"
 * @param {Date|string} date 
 * @param {string} timeStr - "HH:MM"
 * @returns {Date}
 */
const combineDateAndTime = (date, timeStr) => {
  const d = new Date(date);
  const [hours, minutes] = timeStr.split(':').map(Number);
  d.setHours(hours || 0, minutes || 0, 0, 0);
  return d;
};

/**
 * Checks if a proposed booking overlaps with any existing bookings for the equipment
 * @param {string} equipmentId 
 * @param {Date|string} startDate 
 * @param {Date|string} endDate 
 * @param {string} startTime - "HH:MM"
 * @param {string} endTime - "HH:MM"
 * @param {string} [excludeBookingId] - Option to exclude a booking (useful for edits)
 * @returns {Promise<boolean>} - True if there is an overlap, False otherwise
 */
const checkBookingOverlap = async (
  equipmentId,
  startDate,
  endDate,
  startTime,
  endTime,
  excludeBookingId = null
) => {
  const proposedStart = combineDateAndTime(startDate, startTime);
  const proposedEnd = combineDateAndTime(endDate, endTime);

  // Find all active/pending bookings for this equipment
  const query = {
    equipmentId,
    bookingStatus: { $in: ['pending', 'confirmed', 'in-progress'] }
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const existingBookings = await Booking.find(query);

  for (const booking of existingBookings) {
    const existingStart = combineDateAndTime(booking.startDate, booking.startTime);
    const existingEnd = combineDateAndTime(booking.endDate, booking.endTime);

    // Overlap condition: proposedStart < existingEnd && proposedEnd > existingStart
    if (proposedStart < existingEnd && proposedEnd > existingStart) {
      return true; // Overlap detected
    }
  }

  return false; // No overlap
};

module.exports = {
  combineDateAndTime,
  checkBookingOverlap
};
