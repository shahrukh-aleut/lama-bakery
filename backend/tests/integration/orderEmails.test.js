// Pretend mail settings, set before anything reads them. No real email is sent.
process.env.SMTP_HOST = "smtp.test.local";
process.env.SMTP_USER = "sender@test.com";
process.env.SMTP_PASSWORD = "not-a-real-password";
process.env.MAIL_FROM = "Lama Bakery <shop@test.com>";
process.env.SHOP_EMAIL = "";
process.env.ADMIN_URL = "https://shop.test";

const mockSend = jest.fn(async () => ({}));
jest.mock("nodemailer", () => ({ createTransport: () => ({ sendMail: mockSend }) }));

const request = require("supertest");
const app = require("../../src/app");
const db = require("../../src/models");
const { generateToken } = require("../../src/utils/generateToken");

const run = process.env.RUN_DB_TESTS === "true" ? describe : describe.skip;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

run("order emails", () => {
  let customer;
  let admin;
  let product;
  let address;
  const auth = (user) => ({ Authorization: `Bearer ${generateToken(user)}` });
  const place = async (body) =>
    (
      await request(app)
        .post("/api/v1/customer/orders")
        .set(auth(customer))
        .send({ orderType: "DELIVERY", addressId: address.id, paymentMethod: "COD", items: [{ productId: product.id, quantity: 2 }], ...body })
    ).body.data;
  const setStatus = (id, status) =>
    request(app).patch(`/api/v1/admin/orders/${id}/status`).set(auth(admin)).send({ status });
  const mails = async (count) => {
    for (let i = 0; i < 60 && mockSend.mock.calls.length < count; i += 1) await pause(50);
    await pause(150); // catch any extra message
    const sent = mockSend.mock.calls.map(([mail]) => mail);
    mockSend.mockClear();
    return sent;
  };
  const to = (sent, address_) => sent.find((m) => m.to === address_);

  // tests always run against a throwaway database (see config/dbConnection)
  beforeAll(async () => {
    await db.sequelize.sync({ force: true });
    customer = await db.User.create({ name: "Mail Buyer", email: "buyer@test.com", role: "CUSTOMER", status: "ACTIVE" });
    admin = await db.User.create({ name: "Boss", email: "boss@mail.com", role: "ADMIN", status: "ACTIVE" });
    product = await db.Product.create({ name: "Popper", slug: "popper", category: "ACCESSORIES", price: 100 });
    address = await db.Address.create({
      userId: customer.id, fullName: "Mail Buyer", phone: "9876543210", addressLine: "12 Baker Street",
      city: "Gwalior", state: "MP", pincode: "474009",
    });
  });
  afterAll(async () => {
    await pause(300);
    await db.sequelize.close();
  });
  beforeEach(() => mockSend.mockClear());

  it("emails the customer and the shop when an order is placed", async () => {
    const order = await place({ customerNote: "<b>Happy Birthday</b>" });
    const sent = await mails(2);
    expect(sent).toHaveLength(2);

    const mine = to(sent, "buyer@test.com");
    expect(mine.subject).toBe(`Order placed - ${order.orderNumber}`);
    expect(mine.from).toBe("Lama Bakery <shop@test.com>");
    expect(mine.replyTo).toBe("shop@test.com");

    const shop = to(sent, "shop@test.com");
    expect(shop.subject).toContain(`New order ${order.orderNumber}`);
    expect(shop.replyTo).toBe("buyer@test.com");
    for (const detail of [
      order.orderNumber, "Mail Buyer", "9876543210", "buyer@test.com", "12 Baker Street", "Popper",
      "Order Type", "Home delivery", "Delivery date", "Not chosen", "Cash on Delivery (COD)",
      "Total Amount", `₹${order.totalAmount}`, "https://shop.test/admin/orders?search=",
    ]) {
      expect(shop.html).toContain(detail);
    }
    expect(shop.html).not.toContain("Order Status");
    // typed text cannot inject HTML into the shop's inbox
    expect(shop.html).toContain("&lt;b&gt;Happy Birthday&lt;/b&gt;");
    expect(shop.html).not.toContain("<b>Happy Birthday</b>");
  });

  it("tells the customer when the order is delivered", async () => {
    const order = await place({});
    await mails(2);
    for (const status of ["CONFIRMED", "PROCESSING", "READY_FOR_DELIVERY", "OUT_FOR_DELIVERY"]) {
      await setStatus(order.id, status);
    }
    await mails(4);
    await setStatus(order.id, "DELIVERED");
    const sent = await mails(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("buyer@test.com");
    expect(sent[0].subject).toBe(`Your order ${order.orderNumber} has been delivered`);
  });

  it("says picked up for a pickup order", async () => {
    const order = await place({ orderType: "PICKUP", addressId: undefined, deliveryDate: "2027-01-15" });
    const alert = to(await mails(2), "shop@test.com").html;
    for (const detail of ["Pickup from shop", "Pickup date", "2027-01-15", "Cash at pickup (COD)"]) expect(alert).toContain(detail);
    await setStatus(order.id, "CONFIRMED");
    await setStatus(order.id, "PROCESSING");
    await setStatus(order.id, "READY_FOR_DELIVERY");
    await mails(3);
    await setStatus(order.id, "DELIVERED");
    expect((await mails(1))[0].subject).toBe(`Your order ${order.orderNumber} has been picked up`);
  });

  it("tells the shop when a customer cancels", async () => {
    const order = await place({});
    await mails(2);
    await request(app).post(`/api/v1/customer/orders/${order.id}/cancel`).set(auth(customer)).send({ reason: "Wrong date" });
    const sent = await mails(2);
    expect(to(sent, "shop@test.com").subject).toBe(`Order ${order.orderNumber} cancelled by the customer`);
    expect(to(sent, "shop@test.com").html).toContain("Wrong date");
    expect(to(sent, "buyer@test.com").subject).toContain("has been cancelled");
  });

  it("still places the order when email fails", async () => {
    mockSend.mockImplementationOnce(async () => { throw new Error("mail server down"); });
    const order = await place({});
    expect(order.orderNumber).toMatch(/^LB-\d{8}-\d{4}$/);
    await mails(2);
  });
});
