const router = require("express").Router();
const publicCache = require("../middlewares/publicCache");

// Tells the website which optional features are switched on.
router.get("/config", publicCache, (req, res) =>
  res.json({
    success: true,
    data: {
      onlinePayment: require("../config/razorpay").isConfigured,
      whatsappUpdates: require("../services/whatsapp.service").isConfigured(),
      // Email OTP needs SMTP; in development the code is printed instead.
      otpLogin:
        require("../services/email.service").isConfigured || require("../config/env").isDev,
    },
  })
);

router.use("/auth", require("./auth.routes"));
router.use("/customer", require("./customer.routes"));
router.use("/products", require("./product.routes"));
router.use("/cart", require("./cart.routes"));
router.use("/wishlist", require("./wishlist.routes"));
router.use("/coupons", require("./coupon.routes"));
router.use("/webhooks", require("./webhook.routes"));
router.use("/admin", require("./admin.routes"));

module.exports = router;