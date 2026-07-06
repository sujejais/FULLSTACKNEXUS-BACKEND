const express = require('express');
const router = express.Router();

const {
  registerToken,
  sendNotification,
} = require('../controllers/notificationController');

// ✅ register device token
router.post('/register-token', registerToken);

// ✅ send push notification
router.post('/send', sendNotification);

module.exports = router;