const Restaurant = require('../models/restaurant.model');
const Food = require('../models/food.model');


exports.getAllRestaurants = async (req, res) => {
  try {
    const { cuisine, city, rating } = req.query;

    const query = {};

    if (cuisine) {
      query.cuisine = { $in: cuisine.split(',') };
    }

    if (city) {
      query['address.city'] = city;
    }

    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    const restaurants = await Restaurant.find(query).sort({ rating: -1 });
    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    const menuItems = await Food.find({ restaurant: req.params.id });

    res.status(200).json({
      success: true,
      data: {
        restaurant,
        menu: menuItems
      }
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.createRestaurant = async (req, res) => {
  try {
    req.body.owner = req.user.id;

    const restaurant = await Restaurant.create(req.body);

    res.status(201).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.updateRestaurant = async (req, res) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this restaurant'
      });
    }

    restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this restaurant'
      });
    }

    await Food.deleteMany({ restaurant: req.params.id });

    await restaurant.remove();

    res.status(200).json({
      success: true,
      message: 'Restaurant and all associated menu items deleted'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};