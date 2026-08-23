const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsersList,
  toggleUserStatus,
  approveEquipment
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsersList);
router.patch('/users/:id/toggle', toggleUserStatus);
router.patch('/equipment/:id/approve', approveEquipment);

module.exports = router;
