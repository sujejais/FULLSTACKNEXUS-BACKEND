const User = require('../models/User');

const cloudinary = require(
  '../config/cloudinary',
);

const streamifier = require(
  'streamifier',
);

const { db } = require(
  '../config/firebase',
);

exports.updateProfile =
  async (req, res) => {

    try {

      const {
        name,
        phone,
      } = req.body;

      let imageUrl = '';

      if (req.file) {

        const result =
          await new Promise(
            (resolve, reject) => {

              const stream =
                cloudinary.uploader.upload_stream(
                  {
                    folder: 'profiles',
                  },
                  (
                    error,
                    result,
                  ) => {

                    if (error)
                      reject(error);

                    resolve(result);
                  },
                );

              streamifier.createReadStream(
                req.file.buffer,
              ).pipe(stream);
            },
          );

        imageUrl =
          result.secure_url;
      }

      const updatedUser =
        await User.findByIdAndUpdate(
          req.user.userId,
          {
            name,
            phone,

            ...(imageUrl && {
              profileImage:
                imageUrl,
            }),
          },
          {
            new: true,
          },
        );

      await db
        .collection('users')
        .doc(
          updatedUser._id.toString(),
        )
        .set(
          {
            id:
              updatedUser._id.toString(),

            email:
              updatedUser.email,

            name:
              updatedUser.name,

            phone:
              updatedUser.phone,

            profileImage:
              updatedUser.profileImage,
          },
          {
            merge: true,
          },
        );

      res.json(updatedUser);

    } catch (err) {

      res.status(500).json({
        message: err.message,
      });
    }
  };

exports.getProfile = async (
  req,
  res,
) => {

  try {
    const user = await User.findById(
      req.user.userId,
    );
    console.log(user, 'user in backend');

    if (!user) {

      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.json(user);

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });
  }
};