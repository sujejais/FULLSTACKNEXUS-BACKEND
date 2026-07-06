const { body } = require('express-validator');

exports.createOrderValidation = [
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a number greater than 0'),
];

exports.verifyPaymentValidation = [
  body('razorpay_order_id')
    .notEmpty()
    .withMessage('razorpay_order_id required'),

  body('razorpay_payment_id')
    .notEmpty()
    .withMessage('razorpay_payment_id required'),

  body('razorpay_signature')
    .notEmpty()
    .withMessage('razorpay_signature required'),

  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount required'),

  body('userId')
    .notEmpty()
    .withMessage('userId required'),
];
