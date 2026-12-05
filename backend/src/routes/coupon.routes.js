const router = require("express").Router();
const couponController = require("../controllers/coupon.controller");
const { authenticate } = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { validateCouponSchema } = require("../validators/coupon.validator");

router.post(
  "/validate",
  authenticate,
  authorize("CUSTOMER"),
  validate({ body: validateCouponSchema }),
  couponController.validate
);

router.get("/available", authenticate, authorize("CUSTOMER"), couponController.available);

module.exports = router;