const { body } = require('express-validator');

exports.generateValidation = [
  body('prompt')
    .notEmpty()
    .withMessage('Prompt required'),
];
