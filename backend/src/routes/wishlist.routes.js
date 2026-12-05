const router = require("express").Router();
const wishlistController = require("../controllers/wishlist.controller");
const { authenticate } = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { productIdParam } = require("../validators/common");

router.use(authenticate, authorize("CUSTOMER"));

router.get("/", wishlistController.list);
router.post("/:productId", validate({ params: productIdParam }), wishlistController.add);
router.delete("/:productId", validate({ params: productIdParam }), wishlistController.remove);
router.post(
  "/:productId/move-to-cart",
  validate({ params: productIdParam }),
  wishlistController.moveToCart
);

module.exports = router;