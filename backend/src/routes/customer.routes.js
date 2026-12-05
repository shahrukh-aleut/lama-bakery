const router = require("express").Router();
const { authenticate } = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const customerController = require("../controllers/customer.controller");
const addressController = require("../controllers/address.controller");
const orderController = require("../controllers/order.controller");
const paymentController = require("../controllers/payment.controller");
const notificationController = require("../controllers/notification.controller");
const { updateProfileSchema } = require("../validators/customer.validator");
const { createAddressSchema, updateAddressSchema } = require("../validators/address.validator");
const { idParam, paymentOrderIdParam } = require("../validators/common");
const {
  createOrderSchema,
  quoteOrderSchema,
  customerOrderQuerySchema,
  cancelOrderSchema,
  orderIdParam,
} = require("../validators/order.validator");
const {
  createRazorpayOrderSchema,
  verifyPaymentSchema,
} = require("../validators/payment.validator");

router.use(authenticate, authorize("CUSTOMER"));

router.get("/profile", customerController.getProfile);
router.put("/profile", validate({ body: updateProfileSchema }), customerController.updateProfile);

router.get("/addresses", addressController.list);
router.post("/addresses", validate({ body: createAddressSchema }), addressController.create);
router.put(
  "/addresses/:id",
  validate({ params: idParam, body: updateAddressSchema }),
  addressController.update
);
router.delete("/addresses/:id", validate({ params: idParam }), addressController.remove);
router.patch("/addresses/:id/default", validate({ params: idParam }), addressController.setDefault);

router.get(
  "/orders",
  validate({ query: customerOrderQuerySchema }),
  orderController.listMine
);
router.post("/orders", validate({ body: createOrderSchema }), orderController.create);
router.post("/orders/quote", validate({ body: quoteOrderSchema }), orderController.quote);
router.get("/orders/:id", validate({ params: orderIdParam }), orderController.getMine);
router.post(
  "/orders/:id/cancel",
  validate({ params: orderIdParam, body: cancelOrderSchema }),
  orderController.cancelMine
);

router.post(
  "/payments/razorpay/create-order",
  validate({ body: createRazorpayOrderSchema }),
  paymentController.createRazorpayOrder
);
router.post(
  "/payments/razorpay/verify",
  validate({ body: verifyPaymentSchema }),
  paymentController.verify
);
router.get(
  "/payments/:orderId",
  validate({ params: paymentOrderIdParam }),
  paymentController.getCustomerPayment
);

router.get("/notifications", notificationController.list);
router.patch("/notifications/:id/read", validate({ params: idParam }), notificationController.markRead);
router.patch("/notifications/read-all", notificationController.markAllRead);

module.exports = router;