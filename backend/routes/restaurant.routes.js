const express = require('express');
const router = express.Router();
const {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant
} = require('../controllers/restaurant.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.route('/')
  .get(getAllRestaurants)
  .post(protect, authorize('restaurant', 'admin'), createRestaurant);

router.route('/:id')
  .get(getRestaurantById)
  .put(protect, updateRestaurant)
  .delete(protect, deleteRestaurant);

module.exports = router;