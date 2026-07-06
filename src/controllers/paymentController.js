const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/paymentModel');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY,
  key_secret: process.env.RAZORPAY_SECRET,
});


exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // paisa
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.json(order);

  } catch (err) {
    console.log('Razorpay order error:', err);

    res.status(500).json({
      message: 'Order creation failed',
    });
  }
};


exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      userId,
    } = req.body;

    const body =
      razorpay_order_id + '|' + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic =
      expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: 'Invalid signature',
      });
    }

    await Payment.create({
      userId,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amount,
      status: 'success',
    });

    res.json({
      success: true,
      message: 'Payment verified successfully',
    });

  } catch (err) {
    console.log('Verify error:', err);

    res.status(500).json({
      message: 'Verification failed',
    });
  }
};