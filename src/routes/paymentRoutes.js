const express = require('express');

const router = express.Router();

const {
  createOrder,
  verifyPayment,
} = require('../controllers/paymentController');

const validationMiddleware = require('../middleware/validationMiddleware');
const {
  createOrderValidation,
  verifyPaymentValidation,
} = require('../validation/paymentValidation');

router.post('/create-order', createOrderValidation, validationMiddleware, createOrder);

router.post('/verify', verifyPaymentValidation, validationMiddleware, verifyPayment);

module.exports = router;