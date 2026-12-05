const orderService = require("../../src/services/order.service");

describe("order computeCharges", () => {
  const OLD = process.env.DELIVERY_CHARGE;
  const OLD_FREE = process.env.FREE_DELIVERY_ABOVE;

  beforeAll(() => {
    process.env.DELIVERY_CHARGE = "49";
    process.env.FREE_DELIVERY_ABOVE = "999";
  });

  afterAll(() => {
    process.env.DELIVERY_CHARGE = OLD;
    process.env.FREE_DELIVERY_ABOVE = OLD_FREE;
  });

  it("applies delivery charge for DELIVERY below free threshold", () => {
    const r = orderService.computeCharges({ orderType: "DELIVERY", subtotal: 500, discountAmount: 0 });
    expect(r.deliveryCharge).toBe(49);
    expect(r.totalAmount).toBe(549);
  });

  it("waives delivery above free threshold", () => {
    const r = orderService.computeCharges({ orderType: "DELIVERY", subtotal: 1200, discountAmount: 0 });
    expect(r.deliveryCharge).toBe(0);
    expect(r.totalAmount).toBe(1200);
  });

  it("never charges delivery for PICKUP", () => {
    const r = orderService.computeCharges({ orderType: "PICKUP", subtotal: 100, discountAmount: 10 });
    expect(r.deliveryCharge).toBe(0);
    expect(r.totalAmount).toBe(90);
  });

  it("subtracts discount before computing totals", () => {
    const r = orderService.computeCharges({
      orderType: "DELIVERY",
      subtotal: 1000,
      discountAmount: 200,
    });
    // net 800 is below the 999 free-delivery threshold, so ₹49 applies
    expect(r.deliveryCharge).toBe(49);
    expect(r.totalAmount).toBe(849);
  });
});