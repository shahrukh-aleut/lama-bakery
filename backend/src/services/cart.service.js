const db = require("../models");
const ApiError = require("../utils/ApiError");
const { round2 } = require("../utils/format");

const getOrCreateCart = async (userId, transaction) => {
  let cart = await db.Cart.findOne({ where: { userId }, transaction });
  if (!cart) cart = await db.Cart.create({ userId }, { transaction });
  return cart;
};

const buildCartView = async (cart) => {
  const items = await db.CartItem.findAll({
    where: { cartId: cart.id },
    include: [
      {
        model: db.Product,
        as: "product",
        include: [{ model: db.ProductImage, as: "images" }],
      },
      { model: db.ProductVariant, as: "variant" },
    ],
    order: [["createdAt", "ASC"]],
  });

  let subtotal = 0;
  const view = items.map((item) => {
    const product = item.product;
    const variant = item.variant;
    const unitPrice = variant ? Number(variant.price) : Number(product ? product.price : 0);
    const lineTotal = round2(unitPrice * item.quantity);
    subtotal += lineTotal;
    return {
      id: item.id,
      productId: item.productId,
      productVariantId: item.productVariantId,
      quantity: item.quantity,
      product: product
        ? {
            id: product.id,
            name: product.name,
            slug: product.slug,
            category: product.category,
            price: product.price,
            imageUrl:
              [...(product.images || [])].sort((a, b) => a.displayOrder - b.displayOrder)[0]
                ?.imageUrl || null,
          }
        : null,
      variant: variant
        ? { id: variant.id, weightGrams: variant.weightGrams, price: variant.price, sku: variant.sku }
        : null,
      weightGrams: variant ? variant.weightGrams : null,
      unitPrice,
      lineTotal,
    };
  });

  return {
    cartId: cart.id,
    items: view,
    totalItems: view.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: round2(subtotal),
  };
};

const addToCart = async (userId, { productId, productVariantId, quantity }) => {
  const [product, variant, cart] = await Promise.all([
    db.Product.findByPk(productId),
    productVariantId
      ? db.ProductVariant.findOne({ where: { id: productVariantId, productId, isActive: true } })
      : null,
    getOrCreateCart(userId),
  ]);
  if (!product) throw ApiError.notFound("Product not found");
  if (!product.isActive) throw ApiError.badRequest("This product is not available");

  if (product.category === "CAKES") {
    if (!productVariantId) {
      throw ApiError.badRequest("Please select a weight for this cake");
    }
    if (!variant) throw ApiError.badRequest("Selected weight variant is not available");
  } else if (productVariantId) {
    throw ApiError.badRequest("Accessories do not have weight variants");
  }

  const where = { cartId: cart.id, productId };
  where.productVariantId = productVariantId || null;

  const existing = await db.CartItem.findOne({ where });
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, 99);
    await existing.save();
  } else {
    await db.CartItem.create({
      cartId: cart.id,
      productId,
      productVariantId: productVariantId || null,
      quantity,
    });
  }

  return buildCartView(cart);
};

const getCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return buildCartView(cart);
};

const updateItem = async (userId, itemId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const item = await db.CartItem.findOne({ where: { id: itemId, cartId: cart.id } });
  if (!item) throw ApiError.notFound("Cart item not found");
  if (quantity < 1) {
    await item.destroy();
  } else {
    item.quantity = quantity;
    await item.save();
  }
  return buildCartView(cart);
};

const removeItem = async (userId, itemId) => {
  const cart = await getOrCreateCart(userId);
  const item = await db.CartItem.findOne({ where: { id: itemId, cartId: cart.id } });
  if (!item) throw ApiError.notFound("Cart item not found");
  await item.destroy();
  return buildCartView(cart);
};

const clear = async (userId) => {
  const cart = await getOrCreateCart(userId);
  await db.CartItem.destroy({ where: { cartId: cart.id } });
  return buildCartView(cart);
};

module.exports = {
  getOrCreateCart,
  buildCartView,
  addToCart,
  getCart,
  updateItem,
  removeItem,
  clear,
};