const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { db } = require('../config/firebase');
const admin = require('../config/firebase');

exports.register = async (req, res) => {
  try {
    const { email, password, name, phone, profileImage } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: 'User already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      phone,
      profileImage,
    });

    try {
      await db
        .collection('users')
        .doc(user._id.toString())
        .set({
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          phone: user.phone,
          profileImage: user.profileImage || '',
        });
    } catch (firestoreErr) {
      console.log('Firestore sync error:', firestoreErr);
    }

    res.json({
      message: 'Registration successful',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });

  } catch (err) {
    console.log('Register error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt for email:', email);

    const user = await User.findOne({ email });

    if (!user) {
      console.log('User does not exist');
      return res.status(404).json({
        message: 'User does not exist',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      console.log('Incorrect password');
      return res.status(401).json({
        message: 'Incorrect password',
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
      token,
      refreshToken,
    });

    console.log('Login successful for user:', user.email);

  } catch (err) {
    console.log('Login error:', err);
    res.status(500).json({
      message: 'Something went wrong',
    });
  }
};

exports.refreshToken = (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: 'Refresh token required',
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    const newToken = jwt.sign(
      { userId: decoded.userId },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    res.json({ token: newToken });

  } catch (err) {
    res.status(401).json({
      message: 'Invalid refresh token',
    });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    await User.findByIdAndDelete(userId);

    try {
      const docRef = db.collection('users').doc(userId);
      const docSnap = await docRef.get();

      if (docSnap.exists) {
        await docRef.delete();
      }
    } catch (fsErr) {
      console.log('Firestore delete error:', fsErr);
    }

    if (user.firebaseUid) {
      try {
        await admin.auth().deleteUser(user.firebaseUid);
      } catch (authErr) {
        console.log('Firebase Auth error:', authErr);
      }
    }

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });

  } catch (error) {
    console.log('Delete error:', error);
    res.status(500).json({
      message: error.message,
    });
  }
};