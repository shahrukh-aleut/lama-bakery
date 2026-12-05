const { z } = require("zod");

const createRazorpayOrderSchema = z.object({
  orderId: z.string().uuid("A valid order id is required"),
});

const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(5, "razorpayOrderId is required"),
  razorpayPaymentId: z.string().min(5, "razorpayPaymentId is required"),
  razorpaySignature: z.string().min(5, "razorpaySignature is required"),
});

module.exports = { createRazorpayOrderSchema, verifyPaymentSchema };