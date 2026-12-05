const { z } = require("zod");

const addressBase = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(150),
  phone: z.string().trim().regex(/^[0-9]{10,15}$/, "Phone must be 10-15 digits"),
  addressLine: z.string().trim().min(5, "Address line is required").max(500),
  landmark: z.string().trim().max(150).optional(),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, "Pincode must be 6 digits"),
  addressType: z.enum(["HOME", "OFFICE", "OTHER"]).default("HOME"),
  isDefault: z.boolean().optional(),
});

const createAddressSchema = addressBase;

// Zod 4 still applies defaults on a partial schema, so addressType is redefined without one.
const updateAddressSchema = addressBase.partial().extend({
  addressType: z.enum(["HOME", "OFFICE", "OTHER"]).optional(),
});

module.exports = { createAddressSchema, updateAddressSchema };