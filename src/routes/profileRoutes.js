const express = require('express');

const router = express.Router();

const upload = require(
  '../middleware/uploadMiddleware',
);

const authMiddleware = require(
  '../middleware/authMiddleware',
);

const {
  updateProfile,
  getProfile,
} = require(
  '../controllers/profileController',
);


router.get(
  '/',
  authMiddleware,
  getProfile,
);

router.put(
  '/',
  authMiddleware,
  upload.single('image'),
  updateProfile,
);

module.exports = router;