const { z } = require("zod");

const variantInput = z.object({
  weightGrams: z
    .number()
    .int("Weight must be an integer number of grams")
    .min(1, "Weight must be at least 1 gram")
    .max(100000, "Weight too large"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  sku: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
});

const variantsArray = z
  .array(variantInput)
  .min(1, "At least one weight variant is required")
  .refine(
    (arr) => new Set(arr.map((v) => v.weightGrams)).size === arr.length,
    { message: "Duplicate weight variants are not allowed" }
  );

const imageInput = z.object({
  imageUrl: z.string().url("Invalid image url"),
  isPrimary: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

const createProductSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(200),
    description: z.string().trim().max(5000).optional(),
    category: z.enum(["CAKES", "ACCESSORIES"]),
    price: z.coerce.number().min(0).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    images: z.array(imageInput).optional(),
    variants: variantsArray.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.category === "CAKES" && (!data.variants || data.variants.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants"],
        message: "Cake products must have at least one weight variant",
      });
    }
    if (data.category === "ACCESSORIES" && (data.price === undefined || data.price === null)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Accessory products must have a price",
      });
    }
  });

const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    category: z.enum(["CAKES", "ACCESSORIES"]).optional(),
    price: z.coerce.number().min(0).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    images: z.array(imageInput).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

const productStatusSchema = z.object({ isActive: z.boolean() });

const replaceVariantsSchema = z.object({
  variants: variantsArray,
});

const updateVariantSchema = z
  .object({
    price: z.coerce.number().min(0.01).optional(),
    sku: z.string().trim().max(100).optional(),
    isActive: z.boolean().optional(),
    weightGrams: z.number().int().min(1).max(100000).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

const productQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
  category: z.enum(["CAKES", "ACCESSORIES"]).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  isFeatured: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z.enum(["price_asc", "price_desc", "newest", "name_asc"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  replaceVariantsSchema,
  productStatusSchema,
  variantInput,
  updateVariantSchema,
  productQuerySchema,
};