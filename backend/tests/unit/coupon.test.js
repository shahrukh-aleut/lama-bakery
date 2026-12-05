const couponService = require("../../src/services/coupon.service");

describe("coupon computeDiscount", () => {
  it("computes percentage discount capped by maximumDiscount", () => {
    const coupon = { discountType: "PERCENTAGE", discountValue: 10, maximumDiscount: 200 };
    expect(couponService.computeDiscount(coupon, 1000)).toBe(100);
    expect(couponService.computeDiscount(coupon, 5000)).toBe(200);
  });

  it("computes fixed discount not exceeding subtotal", () => {
    const coupon = { discountType: "FIXED", discountValue: 100, maximumDiscount: null };
    expect(couponService.computeDiscount(coupon, 500)).toBe(100);
    expect(couponService.computeDiscount(coupon, 50)).toBe(50);
  });
});