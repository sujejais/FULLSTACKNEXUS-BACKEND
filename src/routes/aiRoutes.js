const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { generateText } = aiController;

const validationMiddleware = require('../middleware/validationMiddleware');
const { generateValidation } = require('../validation/aiValidation');

router.post('/generate', generateValidation, validationMiddleware, generateText);

module.exports = router;
