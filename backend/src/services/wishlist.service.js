const db = require("../models");
const ApiError = require("../utils/ApiError");

const list = async (userId) =>
  db.Wishlist.findAll({
    where: { userId },
    include: [
      {
        model: db.Product,
        as: "product",
        include: [
          { model: db.ProductImage, as: "images" },
          { model: db.ProductVariant, as: "variants", where: { isActive: true }, required: false },
        ],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

const add = async (userId, productId) => {
  const product = await db.Product.findByPk(productId);
  if (!product) throw ApiError.notFound("Product not found");

  const existing = await db.Wishlist.findOne({ where: { userId, productId } });
  if (existing) return existing;

  return db.Wishlist.create({ userId, productId });
};

const remove = async (userId, productId) => {
  const item = await db.Wishlist.findOne({ where: { userId, productId } });
  if (!item) throw ApiError.notFound("Product is not in wishlist");
  await item.destroy();
};

const moveToCart = async (userId, productId) => {
  const wishlistItem = await db.Wishlist.findOne({ where: { userId, productId } });
  if (!wishlistItem) throw ApiError.notFound("Product is not in wishlist");
  const cartService = require("./cart.service");
  const product = await db.Product.findByPk(productId);
  let productVariantId = null;
  if (product.category === "CAKES") {
    const variant = await db.ProductVariant.findOne({
      where: { productId, isActive: true },
      order: [["weightGrams", "ASC"]],
    });
    if (!variant) throw ApiError.badRequest("No available weight for this cake");
    productVariantId = variant.id;
  }
  await wishlistItem.destroy();
  return cartService.addToCart(userId, { productId, productVariantId, quantity: 1 });
};

module.exports = { list, add, remove, moveToCart };