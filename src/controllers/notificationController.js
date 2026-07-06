const { admin } = require('../config/firebase');

// ✅ 1. REGISTER DEVICE TOKEN
exports.registerToken = (req, res) => {
  const { token } = req.body;

  console.log('📱 FCM Token received:', token);

  res.json({
    success: true,
    message: 'Token registered successfully',
  });
};

// ✅ 2. SEND PUSH NOTIFICATION
exports.sendNotification = async (req, res) => {
  const { token, title, body } = req.body;

  try {

    await admin.messaging().send({
      token,

      notification: {
        title,
        body,
      },
    });

    console.log('✅ Notification sent',token);

    res.json({
      success: true,
    });

  } catch (err) {

    console.log(
      '❌ Firebase error:',
      err.message,
    );

    res.status(500).json({
      message: err.message,
    });
  }
};