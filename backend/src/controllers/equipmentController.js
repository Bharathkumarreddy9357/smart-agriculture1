const Equipment = require('../models/Equipment');
const { getDistance } = require('../utils/distanceCalculator');

// @desc    Get all equipment listings (with filter & pagination)
// @route   GET /api/equipment
// @access  Public
exports.getEquipmentList = async (req, res, next) => {
  try {
    const {
      category,
      crop,
      minPrice,
      maxPrice,
      minRating,
      latitude,
      longitude,
      maxDistance,
      search,
      page = 1,
      limit = 10
    } = req.query;

    // Build base query
    const query = {};
    if (req.query.approvalStatus) {
      if (req.query.approvalStatus !== 'all') {
        query.approvalStatus = req.query.approvalStatus;
      }
    } else {
      query.approvalStatus = 'approved';
    }

    // Filters
    if (category) {
      query.category = category;
    }
    
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerHour.$lte = parseFloat(maxPrice);
    }

    if (crop) {
      // Find where crop is in supportedCrops array
      query.supportedCrops = { $in: [new RegExp(crop, 'i')] };
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { model: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    // Fetch matching equipment
    // If coords are provided, we will filter and sort in memory for maximum robustness
    let equipment = await Equipment.find(query)
      .populate('ownerId', 'name phone profileImage')
      .populate('driverId', 'name phone profileImage');

    // If coordinates are provided, compute distance and filter
    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);
    const hasCoords = !isNaN(userLat) && !isNaN(userLon);

    let data = [];

    for (const eq of equipment) {
      let distance = null;
      if (hasCoords && eq.coordinates && eq.coordinates.length === 2) {
        const eqLon = eq.coordinates[0];
        const eqLat = eq.coordinates[1];
        distance = getDistance(userLat, userLon, eqLat, eqLon);
      }

      // Filter by max distance if requested
      if (maxDistance && hasCoords && distance !== null) {
        if (distance > parseFloat(maxDistance)) {
          continue;
        }
      }

      // If coordinates are provided but no custom max distance, check serviceRadius limit
      if (hasCoords && distance !== null && distance > (eq.serviceRadius || 50)) {
        continue;
      }

      data.push({
        ...eq.toObject(),
        distance
      });
    }

    // Sort by distance if coordinates are present
    if (hasCoords) {
      data.sort((a, b) => a.distance - b.distance);
    } else {
      // Default sort by rating or date
      data.sort((a, b) => b.createdAt - a.createdAt);
    }

    // Apply pagination
    const totalCount = data.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const paginatedData = data.slice(startIndex, startIndex + parseInt(limit));

    res.json({
      success: true,
      message: 'Equipment fetched successfully',
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      },
      data: paginatedData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get equipment by ID
// @route   GET /api/equipment/:id
// @access  Public
exports.getEquipmentById = async (req, res, next) => {
  try {
    const eq = await Equipment.findById(req.params.id)
      .populate('ownerId', 'name phone profileImage')
      .populate('driverId', 'name phone profileImage');

    if (!eq) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    // Calculate distance if farmer coordinates are provided in headers or query
    const userLat = parseFloat(req.query.latitude);
    const userLon = parseFloat(req.query.longitude);
    let distance = null;
    if (!isNaN(userLat) && !isNaN(userLon) && eq.coordinates && eq.coordinates.length === 2) {
      distance = getDistance(userLat, userLon, eq.coordinates[1], eq.coordinates[0]);
    }

    res.json({
      success: true,
      data: {
        ...eq.toObject(),
        distance
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create equipment listing
// @route   POST /api/equipment
// @access  Private (Owner/Admin)
exports.createEquipment = async (req, res, next) => {
  try {
    // Inject owner ID
    req.body.ownerId = req.user.id;

    // Handle array fields
    if (typeof req.body.features === 'string') {
      req.body.features = req.body.features.split(',').map(f => f.trim());
    }
    if (typeof req.body.supportedCrops === 'string') {
      req.body.supportedCrops = req.body.supportedCrops.split(',').map(c => c.trim());
    }

    const eq = await Equipment.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: eq
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update equipment listing
// @route   PUT /api/equipment/:id
// @access  Private (Owner/Admin)
exports.updateEquipment = async (req, res, next) => {
  try {
    let eq = await Equipment.findById(req.params.id);

    if (!eq) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    // Check ownership (only owner or admin can update)
    if (eq.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this equipment'
      });
    }

    // Handle array fields
    if (typeof req.body.features === 'string') {
      req.body.features = req.body.features.split(',').map(f => f.trim());
    }
    if (typeof req.body.supportedCrops === 'string') {
      req.body.supportedCrops = req.body.supportedCrops.split(',').map(c => c.trim());
    }

    eq = await Equipment.findOneAndUpdate({ _id: req.params.id }, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Equipment updated successfully',
      data: eq
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete equipment listing
// @route   DELETE /api/equipment/:id
// @access  Private (Owner/Admin)
exports.deleteEquipment = async (req, res, next) => {
  try {
    const eq = await Equipment.findById(req.params.id);

    if (!eq) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    // Check ownership
    if (eq.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this equipment'
      });
    }

    await Equipment.deleteOne({ _id: req.params.id });

    res.json({
      success: true,
      message: 'Equipment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
