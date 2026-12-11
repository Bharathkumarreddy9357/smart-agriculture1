const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const generateToken = require('../utils/generateToken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, location, coordinates } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      location: location || '',
      coordinates: coordinates || [0, 0]
    });

    // If role is farmer, automatically initialize farmer profile
    if (role === 'farmer') {
      try {
        await FarmerProfile.create({
          userId: user._id,
          farmName: `${name}'s Farm`,
          landSize: 0,
          location: location || 'Not Specified',
          coordinates: coordinates || [0, 0]
        });
      } catch (profileErr) {
        // If farmer profile creation fails, delete the user to avoid orphaned records
        await User.findByIdAndDelete(user._id);
        return res.status(500).json({ success: false, message: 'Failed to create farmer profile. Please try again.' });
      }
    }

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get farmer profile
// @route   GET /api/farmers/profile
// @access  Private
exports.getFarmerProfile = async (req, res, next) => {
  try {
    const profile = await FarmerProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found' });
    }
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update/Create farmer profile
// @route   PUT /api/farmers/profile
// @access  Private
exports.updateFarmerProfile = async (req, res, next) => {
  try {
    const {
      farmName,
      landSize,
      landUnit,
      location,
      coordinates,
      district,
      state,
      preferredCrops,
      soilType,
      irrigationType,
      farmDescription
    } = req.body;

    let profile = await FarmerProfile.findOne({ userId: req.user.id });

    const profileData = {
      farmName,
      landSize,
      landUnit,
      location,
      coordinates,
      district,
      state,
      preferredCrops: typeof preferredCrops === 'string' ? preferredCrops.split(',').map(c => c.trim()) : preferredCrops,
      soilType,
      irrigationType,
      farmDescription
    };

    if (!profile) {
      profile = new FarmerProfile({
        userId: req.user.id,
        ...profileData
      });
      await profile.save();
    } else {
      profile = await FarmerProfile.findOneAndUpdate(
        { userId: req.user.id },
        profileData,
        { new: true, runValidators: true }
      );
    }

    // Also update User coordinates and location
    if (location || coordinates) {
      const userUpdate = {};
      if (location) userUpdate.location = location;
      if (coordinates) userUpdate.coordinates = coordinates;
      await User.findByIdAndUpdate(req.user.id, userUpdate);
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile (name, phone)
// @route   PUT /api/auth/profile
// @access  Private
exports.updateUserProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name cannot be empty' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name: name.trim(), phone: phone || req.user.phone },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id:    updatedUser._id,
        name:  updatedUser.name,
        email: updatedUser.email,
        role:  updatedUser.role,
        phone: updatedUser.phone
      }
    });
  } catch (error) {
    next(error);
  }
};
