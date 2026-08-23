const recommendationService = require('../services/recommendationService');

// @desc    Get AI equipment recommendations
// @route   POST /api/recommendations
// @access  Private (Farmer)
exports.getRecommendations = async (req, res, next) => {
  try {
    const { crop, landSize, latitude, longitude, date, category } = req.body;

    const recommendations = await recommendationService.generateRecommendations({
      crop,
      landSize,
      latitude,
      longitude,
      date,
      category
    });

    res.json({
      success: true,
      message: 'AI Recommendations generated successfully',
      data: recommendations
    });
  } catch (error) {
    next(error);
  }
};
