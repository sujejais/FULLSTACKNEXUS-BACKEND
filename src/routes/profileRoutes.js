const express = require('express');

const router = express.Router();

const upload = require(
  '../middleware/uploadMiddleware',
);

const authMiddleware = require(
  '../middleware/authMiddleware',
);

const validationMiddleware = require('../middleware/validationMiddleware');
const { updateProfileValidation } = require('../validation/profileValidation');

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

// For multipart form-data, run multer before validation so `req.body` is available
router.put(
  '/',
  authMiddleware,
  upload.single('image'),
  updateProfileValidation,
  validationMiddleware,
  updateProfile,
);

module.exports = router;