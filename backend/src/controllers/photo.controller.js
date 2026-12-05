const catchAsync = require("../utils/catchAsync");
const ApiError = require("../utils/ApiError");
const photoService = require("../services/photo.service");

// Sends a photo stored in the database.
const show = catchAsync(async (req, res) => {
  const photo = await photoService.findPhoto(req.params.id);
  if (!photo) throw ApiError.notFound("Image not found");
  res.set({
    "Content-Type": photo.contentType,
    // A photo id never gets different bytes, so browsers may keep it.
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  });
  res.send(photo.data);
});

module.exports = { show };
