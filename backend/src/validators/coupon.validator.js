const { z } = require("zod");

const discountType = z.enum(["PERCENTAGE", "FIXED"]);

const baseCoupon = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Code must be at least 3 characters")
    .max(50),
  discountType,
  discountValue: z.coerce.number().positive("Discount value must be greater than 0"),
  minimumOrderAmount: z.coerce.number().min(0).default(0),
  maximumDiscount: z.coerce.number().min(0).optional(),
  usageLimit: z.coerce.number().int().min(1).optional(),
  perUserLimit: z.coerce.number().int().min(1).default(1),
  startDate: z.string().datetime().optional(),
  expiryDate: z.string().datetime(),
  isActive: z.boolean().optional(),
});

const createCouponSchema = baseCoupon.superRefine((data, ctx) => {
  if (data.discountType === "PERCENTAGE" && data.discountValue > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["discountValue"],
      message: "Percentage discount cannot exceed 100",
    });
  }
});

const updateCouponSchema = baseCoupon
  .omit({ code: true })
  .partial()
  // null removes a limit that was set earlier
  .extend({
    // Zod 4 still fills in defaults on a partial schema, which would silently
    // reset these two on every edit.
    minimumOrderAmount: z.coerce.number().min(0).optional(),
    perUserLimit: z.coerce.number().int().min(1).optional(),
    maximumDiscount: z.coerce.number().min(0).nullable().optional(),
    usageLimit: z.coerce.number().int().min(1).nullable().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

const validateCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(50),
  subtotal: z.coerce.number().min(0),
});

const couponParam = z.object({ id: z.string().uuid() });

const couponQuerySchema = z.object({
  search: z.string().trim().max(50).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
});

module.exports = {
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema,
  couponParam,
  couponQuerySchema,
};