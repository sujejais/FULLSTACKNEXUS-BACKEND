const { body } = require('express-validator');

exports.updateProfileValidation = [
  body('name')
    .optional()
    .isString()
    .withMessage('Name must be a string'),

  body('phone')
    .optional()
    .isString()
    .withMessage('Phone must be a string'),
];
