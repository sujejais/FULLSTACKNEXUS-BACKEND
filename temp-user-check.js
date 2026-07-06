require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    const email = 'test@example.com';
    const user = await User.findOne({ email }).lean();
    console.log('USER:', user ? { id: user._id.toString(), email: user.email, passwordHashPreview: user.password ? user.password.slice(0, 10) + '...' : null } : null);
    await mongoose.disconnect();
  } catch (err) {
    console.error('DB CHECK ERROR', err);
    process.exit(1);
  }
})();