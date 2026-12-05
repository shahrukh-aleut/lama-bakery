const router = require("express").Router();
const productController = require("../controllers/product.controller");
const { validate } = require("../middlewares/validate");
const { productQuerySchema } = require("../validators/product.validator");
const publicCache = require("../middlewares/publicCache");

router.get("/", publicCache, validate({ query: productQuerySchema }), productController.list);
router.get("/categories", publicCache, productController.categories);
router.get("/:slug", publicCache, productController.getBySlug);

module.exports = router;