const router = require("express").Router();
const authController = require("../controllers/auth.controller");
const { validate } = require("../middlewares/validate");
const { authenticate } = require("../middlewares/authenticate");
const { authLimiter } = require("../middlewares/rateLimiter");
const {
  requestOtpSchema,
  verifyOtpSchema,
  googleSchema,
} = require("../validators/auth.validator");

// Customer sign-in is passwordless. Password routes live under /admin/auth.
router.post(
  "/otp/request",
  authLimiter,
  validate({ body: requestOtpSchema }),
  authController.requestOtp
);
router.post(
  "/otp/verify",
  authLimiter,
  validate({ body: verifyOtpSchema }),
  authController.verifyOtp
);
router.post("/google", authLimiter, validate({ body: googleSchema }), authController.google);
router.get("/me", authenticate, authController.me);

module.exports = router;
