const mongoose = require('mongoose');

const userSchema =
  new mongoose.Schema(
    {
      email: String,

      password: String,

      name: {
        type: String,
        default: '',
      },

      phone: {
        type: String,
        default: '',
      },

      profileImage: {
        type: String,
        default: '',
      },
    },
    {
      timestamps: true,
    },
  );

module.exports =
  mongoose.model(
    'User',
    userSchema,
  );