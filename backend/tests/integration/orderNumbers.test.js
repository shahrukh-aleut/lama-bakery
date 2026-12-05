const db = require("../../src/models");
const orderService = require("../../src/services/order.service");
const { orderPrefix } = require("../../src/utils/orderNumber");

const run = process.env.RUN_DB_TESTS === "true" ? describe : describe.skip;

describe("order number date", () => {
  it("uses the shop's date in India, not the server's", () => {
    // 8 pm UTC on 30 November is already 1 December in Gwalior
    expect(orderPrefix(new Date("2026-11-30T20:00:00Z"))).toBe("LB-20261201-");
    expect(orderPrefix(new Date("2026-11-30T18:00:00Z"))).toBe("LB-20261130-");
  });
});

run("daily order numbers", () => {
  let customer;
  let product;
  const place = () =>
    orderService.createOrder(customer.id, {
      orderType: "PICKUP",
      paymentMethod: "COD",
      items: [{ productId: product.id, quantity: 1 }],
    });
  const oldOrder = (orderNumber) =>
    db.Order.create({
      orderNumber, userId: customer.id, orderType: "PICKUP", orderStatus: "DELIVERED",
      paymentStatus: "PAID", paymentMethod: "COD", subtotal: 10, totalAmount: 10,
    });

  // tests always run against a throwaway database (see config/dbConnection)
  beforeAll(async () => {
    await db.sequelize.sync({ force: true });
    customer = await db.User.create({ name: "Number Buyer", email: "numbers@test.com", role: "CUSTOMER", status: "ACTIVE" });
    product = await db.Product.create({ name: "Popper", slug: "popper", category: "ACCESSORIES", price: 100 });
  });
  afterAll(async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await db.sequelize.close();
  });

  it("counts 0001, 0002 for today, ignoring old random numbers and other days", async () => {
    const today = orderPrefix();
    await oldOrder(`${today}60BFF325`);
    await oldOrder(`${today}12345678`);
    await oldOrder("LB-20200101-0042");

    expect((await place()).orderNumber).toBe(`${today}0001`);
    expect((await place()).orderNumber).toBe(`${today}0002`);
  });

  it("never gives two orders placed together the same number", async () => {
    const today = orderPrefix();
    const orders = await Promise.all(Array.from({ length: 6 }, place));
    expect(orders.map((o) => o.orderNumber).sort()).toEqual(
      [3, 4, 5, 6, 7, 8].map((n) => `${today}000${n}`)
    );
  });

  it("does not use up a number when an order fails, and keeps counting after 9999", async () => {
    const today = orderPrefix();
    await expect(
      orderService.createOrder(customer.id, { orderType: "DELIVERY", paymentMethod: "COD", items: [{ productId: product.id, quantity: 1 }] })
    ).rejects.toThrow("Delivery address is required");
    expect((await place()).orderNumber).toBe(`${today}0009`);

    await oldOrder(`${today}9999`);
    expect((await place()).orderNumber).toBe(`${today}10000`);
  });
});
