const { z } = require("zod");

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9]{10,15}$/, "Phone must be 10-15 digits")
      .optional(),
    profileImage: z.string().url().optional().or(z.literal("")),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

const adminStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "BLOCKED"]),
});

module.exports = { updateProfileSchema, adminStatusSchema };