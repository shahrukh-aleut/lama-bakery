const rateLimit = require("express-rate-limit");
const ApiError = require("../utils/ApiError");

const handler = (req, res) => {
  const err = ApiError.tooMany("Too many requests, please try again later");
  res.status(err.statusCode).json({ success: false, message: err.message });
};

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

module.exports = { generalLimiter, authLimiter, writeLimiter };