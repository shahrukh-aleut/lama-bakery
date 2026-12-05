const { z } = require("zod");
const { uuid } = require("./common");

const orderItemInput = z.object({
  productId: uuid,
  productVariantId: uuid.optional(),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

const createOrderSchema = z
  .object({
    orderType: z.enum(["DELIVERY", "PICKUP"]),
    addressId: uuid.optional(),
    paymentMethod: z.enum(["RAZORPAY", "COD"]),
    couponCode: z.string().trim().toUpperCase().max(50).optional(),
    deliveryDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")
      .optional(),
    deliverySlot: z.string().trim().max(50).optional(),
    pickupLocation: z.string().trim().max(255).optional(),
    customerNote: z.string().trim().max(1000).optional(),
    whatsappOptIn: z.boolean().optional(),
    items: z.array(orderItemInput).min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.orderType === "DELIVERY" && !data.addressId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["addressId"],
        message: "Delivery address is required for DELIVERY orders",
      });
    }
  });

const quoteOrderSchema = z.object({
  orderType: z.enum(["DELIVERY", "PICKUP"]),
  couponCode: z.string().trim().toUpperCase().max(50).optional(),
});

const adminOrderQuerySchema = z.object({
  status: z.string().trim().optional(),
  paymentStatus: z.string().trim().optional(),
  orderType: z.enum(["DELIVERY", "PICKUP"]).optional(),
  paymentMethod: z.enum(["RAZORPAY", "COD"]).optional(),
  search: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
});

const customerOrderQuerySchema = z.object({
  status: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const updateStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "READY_FOR_DELIVERY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
  notes: z.string().trim().max(1000).optional(),
});

const cancelOrderSchema = z.object({
  reason: z.string().trim().max(1000).optional(),
});

const orderIdParam = z.object({ id: uuid });

module.exports = {
  createOrderSchema,
  quoteOrderSchema,
  adminOrderQuerySchema,
  customerOrderQuerySchema,
  updateStatusSchema,
  cancelOrderSchema,
  orderIdParam,
};