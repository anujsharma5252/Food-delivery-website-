const express = require('express');
const router = express.Router();
const {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood
} = require('../controllers/food.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.route('/')
  .get(getAllFoods)
  .post(protect, authorize('restaurant', 'admin'), createFood);

router.route('/:id')
  .get(getFoodById)
  .put(protect, updateFood)
  .delete(protect, deleteFood);

module.exports = router;