const router = require("express").Router();
const cartController = require("../controllers/cart.controller");
const { authenticate } = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { writeLimiter } = require("../middlewares/rateLimiter");
const {
  addToCartSchema,
  updateCartItemSchema,
  cartItemParam,
} = require("../validators/cart.validator");

router.use(authenticate, authorize("CUSTOMER"));

router.get("/", cartController.getCart);
router.post("/items", writeLimiter, validate({ body: addToCartSchema }), cartController.addItem);
router.put(
  "/items/:id",
  validate({ params: cartItemParam, body: updateCartItemSchema }),
  cartController.updateItem
);
router.delete("/items/:id", validate({ params: cartItemParam }), cartController.removeItem);
router.delete("/clear", cartController.clear);

module.exports = router;