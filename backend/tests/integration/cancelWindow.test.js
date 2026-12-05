const request = require("supertest");
const app = require("../../src/app");
const db = require("../../src/models");
const { generateToken } = require("../../src/utils/generateToken");

const run = process.env.RUN_DB_TESTS === "true" ? describe : describe.skip;

run("cancelling within 10 minutes", () => {
  let customer;
  let admin;
  let product;
  const auth = (user) => ({ Authorization: `Bearer ${generateToken(user)}` });
  const place = async () =>
    (
      await request(app)
        .post("/api/v1/customer/orders")
        .set(auth(customer))
        .send({ orderType: "PICKUP", paymentMethod: "COD", items: [{ productId: product.id, quantity: 1 }] })
    ).body.data;
  const age = (id, minutes) =>
    db.sequelize.query(
      db.sequelize.getDialect() === "mysql"
        ? "UPDATE orders SET created_at = DATE_SUB(UTC_TIMESTAMP(), INTERVAL :minutes MINUTE) WHERE id = :id"
        : "UPDATE orders SET created_at = NOW() - (:minutes * INTERVAL '1 minute') WHERE id = :id",
      { replacements: { id, minutes } }
    );
  const secondsLeft = async (id) =>
    (await request(app).get(`/api/v1/customer/orders/${id}`).set(auth(customer))).body.data.cancelSecondsLeft;
  const cancel = (id) => request(app).post(`/api/v1/customer/orders/${id}/cancel`).set(auth(customer)).send({});
  const setStatus = (id, status) =>
    request(app).patch(`/api/v1/admin/orders/${id}/status`).set(auth(admin)).send({ status });

  // tests always run against a throwaway database (see config/dbConnection)
  beforeAll(async () => {
    await db.sequelize.sync({ force: true });
    customer = await db.User.create({ name: "Quick Buyer", email: "quick@test.com", role: "CUSTOMER", status: "ACTIVE" });
    admin = await db.User.create({ name: "Boss", email: "boss@window.com", role: "ADMIN", status: "ACTIVE" });
    product = await db.Product.create({ name: "Popper", slug: "popper", category: "ACCESSORIES", price: 100 });
  });
  afterAll(async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await db.sequelize.close();
  });

  it("allows it for a new order and reports the time left", async () => {
    const order = await place();
    const list = (await request(app).get("/api/v1/customer/orders").set(auth(customer))).body.data;
    expect(list[0].cancelSecondsLeft).toBeGreaterThan(590);
    expect(list[0].cancelSecondsLeft).toBeLessThanOrEqual(600);
    expect((await cancel(order.id)).status).toBe(200);
    expect(await secondsLeft(order.id)).toBe(0);
  });

  it("still allows it after 9 minutes, also once confirmed", async () => {
    const order = await place();
    await setStatus(order.id, "CONFIRMED");
    await age(order.id, 9);
    expect(await secondsLeft(order.id)).toBeGreaterThan(0);
    expect((await cancel(order.id)).status).toBe(200);
  });

  it("refuses after 10 minutes, but the admin can still cancel", async () => {
    const order = await place();
    await age(order.id, 11);
    expect(await secondsLeft(order.id)).toBe(0);
    const refused = await cancel(order.id);
    expect(refused.status).toBe(400);
    expect(refused.body.message).toContain("within 10 minutes");
    expect((await setStatus(order.id, "CANCELLED")).status).toBe(200);
  });

  it("refuses once the shop has started preparing", async () => {
    const order = await place();
    await setStatus(order.id, "CONFIRMED");
    await setStatus(order.id, "PROCESSING");
    expect(await secondsLeft(order.id)).toBe(0);
    expect((await cancel(order.id)).status).toBe(400);
  });
});
