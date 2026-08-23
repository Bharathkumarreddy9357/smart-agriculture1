const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { getDistance } = require('../utils/distanceCalculator');

/**
 * Calculate crop compatibility score (Max: 25)
 */
const calculateCropCompatibility = (equipment, crop) => {
  if (!crop) return 15; // default neutral
  
  const targetCrop = crop.toLowerCase().trim();
  const supported = (equipment.supportedCrops || []).map(c => c.toLowerCase().trim());
  
  if (supported.includes(targetCrop)) {
    return 25;
  }
  
  // General equipment category compatibility
  const category = equipment.category.toLowerCase();
  if (category === 'tractor' || category === 'plough' || category === 'cultivator' || category === 'rotavator') {
    // Tractors/ploughs are general purpose and can work on almost any crop
    return 20;
  }
  
  // Specific harvesters or transplanters that do not list the target crop
  if (category.includes('harvester') || category.includes('transplanter')) {
    return 5; // Low compatibility if crop matches are not defined
  }
  
  return 12;
};

/**
 * Calculate land size compatibility score (Max: 20)
 */
const calculateLandSizeCompatibility = (equipment, landSize) => {
  if (!landSize) return 15; // default neutral
  
  const size = parseFloat(landSize);
  const min = equipment.minimumLandSize || 0;
  const max = equipment.maximumLandSize || 9999;
  
  if (size >= min && size <= max) {
    return 20;
  }
  
  if (size < min) {
    // Farm is too small for this heavy equipment (e.g. giant combine harvester on 0.5 acre)
    return 5;
  }
  
  if (size > max) {
    // Farm is too large, will take too long for small equipment
    return 10;
  }
  
  return 15;
};

/**
 * Calculate distance score (Max: 20)
 */
const calculateDistanceScore = (equipment, distance) => {
  if (distance === null || distance === undefined) return 10;
  
  const radius = equipment.serviceRadius || 50;
  
  if (distance > radius) {
    return 0; // out of service range
  }
  
  if (distance <= 5) {
    return 20;
  }
  if (distance <= 15) {
    return 16;
  }
  if (distance <= 30) {
    return 12;
  }
  
  // Map linearly for rest of radius
  const score = Math.round(12 * (1 - (distance - 30) / (radius - 30)));
  return Math.max(5, score);
};

/**
 * Calculate price score (Max: 10)
 */
const calculatePriceScore = (equipment) => {
  const price = equipment.pricePerHour;
  if (price <= 400) return 10;
  if (price <= 800) return 9;
  if (price <= 1200) return 7;
  if (price <= 2000) return 5;
  return 3;
};

/**
 * Calculate rating score (Max: 10)
 */
const calculateRatingScore = (equipment) => {
  const rating = equipment.rating;
  if (rating === 0) return 7; // Neutral default for new listings
  return Math.round(rating * 2); // 5 stars = 10 pts, 4 stars = 8 pts, etc.
};

/**
 * Generate AI Equipment Recommendations
 */
const generateRecommendations = async ({ crop, landSize, latitude, longitude, date, category }) => {
  const query = {
    approvalStatus: 'approved',
    availabilityStatus: 'available'
  };

  if (category) {
    query.category = category;
  }

  const allEquipment = await Equipment.find(query).populate('ownerId', 'name phone profileImage');
  const recommendations = [];

  // Parse Date for availability check (assume full-day availability check)
  let checkDate = null;
  if (date) {
    checkDate = new Date(date);
  }

  for (const eq of allEquipment) {
    // 1. Calculate Distance
    let distance = null;
    if (latitude && longitude && eq.coordinates && eq.coordinates.length === 2) {
      const eqLon = eq.coordinates[0];
      const eqLat = eq.coordinates[1];
      distance = getDistance(parseFloat(latitude), parseFloat(longitude), eqLat, eqLon);
    }

    // Skip if outside service radius
    const radius = eq.serviceRadius || 50;
    if (distance !== null && distance > radius) {
      continue;
    }

    // 2. Calculate Availability Score (Max 15)
    let isAvailable = true;
    let availabilityScore = 15;
    if (checkDate) {
      // Find any overlapping bookings that are confirmed or in-progress
      const startOfDay = new Date(checkDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(checkDate.setHours(23, 59, 59, 999));
      
      const overlapBooking = await Booking.findOne({
        equipmentId: eq._id,
        bookingStatus: { $in: ['confirmed', 'in-progress', 'pending'] },
        $or: [
          { startDate: { $lte: endOfDay }, endDate: { $gte: startOfDay } }
        ]
      });

      if (overlapBooking) {
        isAvailable = false;
        availabilityScore = 0;
      }
    }

    // Compute sub-scores
    const cropScore = calculateCropCompatibility(eq, crop);
    const landScore = calculateLandSizeCompatibility(eq, landSize);
    const distScore = calculateDistanceScore(eq, distance);
    const priceScore = calculatePriceScore(eq);
    const rateScore = calculateRatingScore(eq);

    const totalScore = cropScore + landScore + distScore + availabilityScore + priceScore + rateScore;

    // Build reasoning details
    const reasons = [];
    if (cropScore >= 20) reasons.push(`Suitable for ${crop || 'your crop'} cultivation`);
    if (landScore >= 18) reasons.push(`Capacity fits ${landSize || 'your'} acres perfectly`);
    if (distScore >= 15) reasons.push(`Located close by (${distance} km away)`);
    if (rateScore >= 8) reasons.push(`Highly rated equipment and owner`);
    if (priceScore >= 8) reasons.push('Competitive pricing');
    if (isAvailable && checkDate) reasons.push('Available on requested date');

    recommendations.push({
      equipment: eq,
      recommendationScore: totalScore,
      distance: distance,
      reasons: reasons,
      breakdown: {
        cropCompatibility: cropScore,
        landSizeCompatibility: landScore,
        distanceScore: distScore,
        availabilityScore: availabilityScore,
        priceScore: priceScore,
        ratingScore: rateScore
      }
    });
  }

  // Sort by recommendation score descending
  return recommendations.sort((a, b) => b.recommendationScore - a.recommendationScore);
};

module.exports = {
  calculateCropCompatibility,
  calculateLandSizeCompatibility,
  calculateDistanceScore,
  calculatePriceScore,
  calculateRatingScore,
  generateRecommendations
};
