const { z } = require("zod");
const { uuid } = require("./common");

const addToCartSchema = z.object({
  productId: uuid,
  productVariantId: uuid.optional(),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Quantity must be at least 1")
    .max(99)
    .default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(99),
});

const cartItemParam = z.object({ id: uuid });

module.exports = { addToCartSchema, updateCartItemSchema, cartItemParam };