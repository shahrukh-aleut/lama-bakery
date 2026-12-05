const multer = require("multer");
const ApiError = require("../utils/ApiError");

const storage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
  if (/^image\/(jpeg|jpg|png|webp|gif)$/.test(file.mimetype)) {
    return cb(null, true);
  }
  return cb(ApiError.badRequest("Only image files are allowed"));
};

// The website shrinks every photo to this size before sending it.
const MAX_PHOTO_BYTES = 100 * 1024;

const upload = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: MAX_PHOTO_BYTES, files: 8 },
});

module.exports = upload;