const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { generateText } = aiController;

router.post('/generate', generateText);

module.exports = router;
