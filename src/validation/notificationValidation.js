const { body } = require('express-validator');

exports.registerTokenValidation = [
  body('token')
    .notEmpty()
    .withMessage('Token required'),
];

exports.sendNotificationValidation = [
  body('token')
    .notEmpty()
    .withMessage('Token required'),

  body('title')
    .notEmpty()
    .withMessage('Title required'),

  body('body')
    .notEmpty()
    .withMessage('Body required'),
];
