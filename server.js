require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Database Connected'));

app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/ai', require('./src/routes/aiRoutes'));
app.use('/api/payment', require('./src/routes/paymentRoutes'));
app.use('/api/notification', require('./src/routes/notificationRoutes'));
app.use(
  '/api/profile',
  require(
    './src/routes/profileRoutes',
  ),
);


// Global error handler (must be after routes)
app.use(require('./src/middleware/errorMiddleware'));

app.listen(5000, () => console.log("Server running"));