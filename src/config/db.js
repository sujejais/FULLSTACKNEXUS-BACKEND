const mongoose = require('mongoose');
const dns = require('dns');

// ✅ MUST be before connect
dns.setDefaultResultOrder('ipv4first');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('✅ MongoDB connected');
  } catch (err) {
    console.log('❌ DB error:', err.message);
  }
};

module.exports = connectDB;