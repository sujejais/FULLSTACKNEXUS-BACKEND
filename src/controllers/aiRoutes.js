const router = require('express').Router();
const { generate } = require('../controllers/aiController');

router.post('/generate', generate);

module.exports = router;
