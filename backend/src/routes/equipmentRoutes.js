const express = require('express');
const router = express.Router();
const {
  getEquipmentList,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment
} = require('../controllers/equipmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getEquipmentList)
  .post(protect, authorize('owner', 'admin'), createEquipment);

router.route('/:id')
  .get(getEquipmentById)
  .put(protect, authorize('owner', 'admin'), updateEquipment)
  .delete(protect, authorize('owner', 'admin'), deleteEquipment);

module.exports = router;
