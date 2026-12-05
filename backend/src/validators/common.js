const { z } = require("zod");

const uuid = z.string().uuid("Must be a valid UUID");
const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(12);

const paginationQuery = z.object({
  page,
  limit,
  sort: z.string().optional(),
  search: z.string().trim().max(150).optional(),
});

const idParam = z.object({ id: uuid });
const productIdParam = z.object({ productId: uuid });
const productImageParam = z.object({ id: uuid, imageId: uuid });
const variantIdParam = z.object({ variantId: uuid });
const paymentOrderIdParam = z.object({ orderId: uuid });

module.exports = {
  uuid,
  paginationQuery,
  idParam,
  productIdParam,
  productImageParam,
  variantIdParam,
  paymentOrderIdParam,
  page,
  limit,
};