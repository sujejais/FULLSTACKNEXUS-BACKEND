const express = require('express');
const router = express.Router();

const {
  registerToken,
  sendNotification,
} = require('../controllers/notificationController');

const validationMiddleware = require('../middleware/validationMiddleware');
const {
  registerTokenValidation,
  sendNotificationValidation,
} = require('../validation/notificationValidation');

// ✅ register device token
router.post('/register-token', registerTokenValidation, validationMiddleware, registerToken);

// ✅ send push notification
router.post('/send', sendNotificationValidation, validationMiddleware, sendNotification);

module.exports = router;