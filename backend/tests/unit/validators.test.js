const { requestOtpSchema, verifyOtpSchema } = require("../../src/validators/auth.validator");
const { createProductSchema } = require("../../src/validators/product.validator");
const { createOrderSchema } = require("../../src/validators/order.validator");

describe("validators", () => {
  it("normalizes the email for an OTP request", () => {
    const r = requestOtpSchema.safeParse({ email: "  John@Gmail.com " });
    expect(r.success).toBe(true);
    expect(r.data.email).toBe("john@gmail.com");
  });

  it("rejects an OTP that is not 6 digits", () => {
    const r = verifyOtpSchema.safeParse({ email: "john@gmail.com", otp: "12a45" });
    expect(r.success).toBe(false);
  });

  it("requires weight variants for cakes", () => {
    const r = createProductSchema.safeParse({ name: "Chocolate Cake", category: "CAKES" });
    expect(r.success).toBe(false);
  });

  it("requires a price for accessories", () => {
    const r = createProductSchema.safeParse({ name: "Candles", category: "ACCESSORIES" });
    expect(r.success).toBe(false);
  });

  it("accepts an accessory with price", () => {
    const r = createProductSchema.safeParse({ name: "Candles", category: "ACCESSORIES", price: 99 });
    expect(r.success).toBe(true);
  });

  it("requires an address for delivery orders", () => {
    const r = createOrderSchema.safeParse({ orderType: "DELIVERY", paymentMethod: "COD" });
    expect(r.success).toBe(false);
  });

  it("accepts pickup orders without address", () => {
    const r = createOrderSchema.safeParse({ orderType: "PICKUP", paymentMethod: "COD" });
    expect(r.success).toBe(true);
  });
});