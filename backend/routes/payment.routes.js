const express = require('express');
const router = express.Router();
const {
  createPayment,
  verifyPayment,
  getPaymentById
} = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/create', protect, createPayment);
router.post('/verify', protect, verifyPayment);
router.get('/:id', protect, getPaymentById);

module.exports = router;