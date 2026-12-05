const router = require("express").Router();
const authController = require("../controllers/auth.controller");
const dashboardController = require("../controllers/dashboard.controller");
const customerController = require("../controllers/customer.controller");
const productController = require("../controllers/product.controller");
const orderController = require("../controllers/order.controller");
const paymentController = require("../controllers/payment.controller");
const couponController = require("../controllers/coupon.controller");
const adminActivity = require("../services/adminActivity.service");

const { authenticate } = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { authLimiter, writeLimiter } = require("../middlewares/rateLimiter");
const upload = require("../middlewares/upload");
const { idParam, variantIdParam, productImageParam } = require("../validators/common");
const {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require("../validators/auth.validator");
const { adminStatusSchema } = require("../validators/customer.validator");
const {
  createProductSchema,
  updateProductSchema,
  updateVariantSchema,
  productStatusSchema,
  variantInput,
} = require("../validators/product.validator");
const {
  adminOrderQuerySchema,
  updateStatusSchema,
  orderIdParam,
} = require("../validators/order.validator");
const {
  createCouponSchema,
  updateCouponSchema,
  couponParam,
  couponQuerySchema,
} = require("../validators/coupon.validator");

router.post(
  "/auth/login",
  authLimiter,
  validate({ body: loginSchema }),
  authController.adminLogin
);
router.post(
  "/auth/forgot-password",
  authLimiter,
  validate({ body: forgotPasswordSchema }),
  authController.forgotPassword
);
router.post(
  "/auth/reset-password",
  authLimiter,
  validate({ body: resetPasswordSchema }),
  authController.resetPassword
);

router.use(authenticate, authorize("ADMIN"));

router.post(
  "/auth/change-password",
  validate({ body: changePasswordSchema }),
  authController.changePassword
);

router.get("/dashboard/summary", dashboardController.summary);
router.get("/dashboard/overview", dashboardController.overview);
router.get("/dashboard/sales", dashboardController.sales);
router.get("/dashboard/revenue", dashboardController.revenue);
router.get("/dashboard/top-products", dashboardController.topProducts);
router.get("/dashboard/top-categories", dashboardController.topCategories);
router.get("/dashboard/recent-orders", dashboardController.recentOrders);

router.get("/customers", customerController.adminList);
router.get("/customers/:id", validate({ params: idParam }), customerController.adminGet);
router.patch(
  "/customers/:id/status",
  validate({ params: idParam, body: adminStatusSchema }),
  customerController.adminUpdateStatus
);
router.get("/customers/:id/orders", validate({ params: idParam }), customerController.adminOrders);

router.get("/products", productController.adminList);
router.post(
  "/products",
  writeLimiter,
  validate({ body: createProductSchema }),
  productController.create
);
router.put(
  "/products/:id",
  validate({ params: idParam, body: updateProductSchema }),
  productController.update
);
router.delete("/products/:id", validate({ params: idParam }), productController.archive);
router.patch(
  "/products/:id/status",
  validate({ params: idParam, body: productStatusSchema }),
  productController.updateStatus
);
router.post(
  "/products/:id/images",
  upload.array("images", 8),
  validate({ params: idParam }),
  productController.uploadImages
);
router.delete(
  "/products/:id/images/:imageId",
  validate({ params: productImageParam }),
  productController.removeImage
);
router.patch(
  "/products/:id/images/:imageId/primary",
  validate({ params: productImageParam }),
  productController.setPrimaryImage
);
router.post(
  "/products/:id/variants",
  validate({ params: idParam, body: variantInput }),
  productController.addVariant
);
router.put(
  "/products/variants/:variantId",
  validate({ params: variantIdParam, body: updateVariantSchema }),
  productController.updateVariant
);
router.delete(
  "/products/variants/:variantId",
  validate({ params: variantIdParam }),
  productController.removeVariant
);

router.get("/orders", validate({ query: adminOrderQuerySchema }), orderController.adminList);
router.get("/orders/:id", validate({ params: orderIdParam }), orderController.adminGet);
router.patch(
  "/orders/:id/status",
  validate({ params: orderIdParam, body: updateStatusSchema }),
  orderController.adminUpdateStatus
);

router.get("/payments", paymentController.adminList);
router.post("/payments/:id/refund", validate({ params: idParam }), paymentController.refund);

router.get("/coupons", validate({ query: couponQuerySchema }), couponController.list);
router.post(
  "/coupons",
  writeLimiter,
  validate({ body: createCouponSchema }),
  couponController.create
);
router.put(
  "/coupons/:id",
  validate({ params: couponParam, body: updateCouponSchema }),
  couponController.update
);
router.delete("/coupons/:id", validate({ params: couponParam }), couponController.remove);

router.get("/activity-logs", async (req, res, next) => {
  try {
    const result = await adminActivity.list({
      page: req.query.page,
      limit: req.query.limit,
      entityType: req.query.entityType,
      adminId: req.query.adminId,
    });
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;