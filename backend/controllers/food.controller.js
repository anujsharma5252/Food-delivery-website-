const Food = require('../models/food.model');
const Restaurant = require('../models/restaurant.model');


exports.getAllFoods = async (req, res) => {
  try {
    const { category, restaurant, vegetarian, vegan, glutenFree, minPrice, maxPrice } = req.query;

    const query = {};

    if (category) {
      query.category = category;
    }

    if (restaurant) {
      query.restaurant = restaurant;
    }

    if (vegetarian === 'true') {
      query.isVegetarian = true;
    }

    if (vegan === 'true') {
      query.isVegan = true;
    }

    if (glutenFree === 'true') {
      query.isGlutenFree = true;
    }

    if (minPrice && maxPrice) {
      query.price = { $gte: parseFloat(minPrice), $lte: parseFloat(maxPrice) };
    } else if (minPrice) {
      query.price = { $gte: parseFloat(minPrice) };
    } else if (maxPrice) {
      query.price = { $lte: parseFloat(maxPrice) };
    }

    const foods = await Food.find(query)
      .populate('restaurant', 'name image rating')
      .sort({ rating: -1 });

    res.status(200).json({
      success: true,
      count: foods.length,
      data: foods
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate('restaurant', 'name address image rating');

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: food
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Food item not found' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.createFood = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.body.restaurant);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add food items to this restaurant'
      });
    }

    const food = await Food.create(req.body);

    res.status(201).json({
      success: true,
      data: food
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.updateFood = async (req, res) => {
  try {
    let food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const restaurant = await Restaurant.findById(food.restaurant);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Associated restaurant not found'
      });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this food item'
      });
    }

    food = await Food.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: food
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.deleteFood = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const restaurant = await Restaurant.findById(food.restaurant);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Associated restaurant not found'
      });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this food item'
      });
    }

    await food.remove();

    res.status(200).json({
      success: true,
      message: 'Food item deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};