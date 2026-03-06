const Order = require('../models/order.model');
const Restaurant = require('../models/restaurant.model');
const Food = require('../models/food.model');

exports.getOrders = async (req, res) => {
  try {
    let query;

    if (req.user.role === 'admin') {
      query = Order.find()
        .populate('user', 'name email')
        .populate('restaurant', 'name')
        .populate('items.food', 'name image');
    }
    else if (req.user.role === 'restaurant') {
      const restaurants = await Restaurant.find({ owner: req.user.id });
      const restaurantIds = restaurants.map(restaurant => restaurant._id);

      query = Order.find({ restaurant: { $in: restaurantIds } })
        .populate('user', 'name email')
        .populate('restaurant', 'name')
        .populate('items.food', 'name image');
    }
    else {
      query = Order.find({ user: req.user.id })
        .populate('restaurant', 'name image')
        .populate('items.food', 'name image');
    }

    const orders = await query.sort('-createdAt');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('restaurant', 'name image address')
      .populate('items.food', 'name image price');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (
      req.user.role !== 'admin' &&
      order.user._id.toString() !== req.user.id &&
      req.user.role === 'restaurant'
    ) {
      const restaurant = await Restaurant.findById(order.restaurant);
      if (!restaurant || restaurant.owner.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
      }
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, specialInstructions, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please add at least one item' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const foodItem = await Food.findById(item.food);
      if (!foodItem) {
        return res.status(404).json({
          success: false,
          message: `Food item with ID ${item.foodId} not found`
        });
      }

      if (!foodItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${foodItem.name} is not available at the moment`
        });
      }

      const itemTotal = foodItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        food: foodItem._id,
        quantity: item.quantity,
        price: foodItem.price,
        name: foodItem.name
      });
    }

    const order = await Order.create({
      user: req.user.id,
      restaurant: restaurantId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      specialInstructions,
      paymentDetails: {
        paymentMethod
      }
    });

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error("HERE",error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Please provide a status' });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (req.user.role !== 'admin') {
      const restaurant = await Restaurant.findById(order.restaurant);

      if (!restaurant || restaurant.owner.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this order' });
      }
    }

    order.orderStatus = status;

    if (status === 'delivered') {
      order.deliveryTime = Date.now();
    }

    await order.save();

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};


exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (req.user.role !== 'admin' && order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    if (order.orderStatus === 'delivered' || order.orderStatus === 'out_for_delivery') {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled as it is already ${order.orderStatus}`
      });
    }

    order.orderStatus = 'cancelled';
    await order.save();

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};