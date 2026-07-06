const express = require('express');

const router = express.Router();

const {
  register,
  login,
  refreshToken,
  deleteAccount,
} = require(
  '../controllers/authController',
);

const validationMiddleware = require(
  '../middleware/validationMiddleware',
);

const authMiddleware = require(
  '../middleware/authMiddleware',
);

const {
  registerValidation,
  loginValidation,
} = require(
  '../validation/authValidation',
);

router.post(
  '/register',
  registerValidation,
  validationMiddleware,
  register,
);

router.post(
  '/login',
  loginValidation,
  validationMiddleware,
  login,
);

router.post(
  '/refresh',
  refreshToken,
);

router.delete(
  '/delete-account',
  authMiddleware,
  deleteAccount
);

module.exports = router;