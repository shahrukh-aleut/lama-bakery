const request = require("supertest");

// Razorpay is replaced by a stand-in: no real keys, no network, no money.
const mockRazorpay = {
  orders: { create: jest.fn(async () => ({ id: "order_test123" })) },
  payments: { refund: jest.fn(async () => ({ id: "rfnd_test1" })) },
};
jest.mock("../../src/config/razorpay", () => ({
  razorpay: mockRazorpay,
  isConfigured: true,
  verifyPaymentSignature: ({ signature }) => signature === "good-signature",
  verifyWebhookSignature: ({ signature }) => signature === "good-hook",
}));
jest.mock("../../src/middlewares/rateLimiter", () => {
  const pass = (req, res, next) => next();
  return { generalLimiter: pass, authLimiter: pass, writeLimiter: pass };
});

const RUN = process.env.RUN_DB_TESTS === "true";
const app = require("../../src/app");
const db = require("../../src/models");
const { generateToken } = require("../../src/utils/generateToken");
const whatsapp = require("../../src/services/whatsapp.service");

const describeIf = RUN ? describe : describe.skip;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe("WhatsApp phone numbers", () => {
  it("adds the Indian country code and rejects unusable numbers", () => {
    expect(whatsapp.normalizePhone("98765 43210")).toBe("919876543210");
    expect(whatsapp.normalizePhone("09876543210")).toBe("919876543210");
    expect(whatsapp.normalizePhone("+91 98765-43210")).toBe("919876543210");
    expect(whatsapp.normalizePhone("12345")).toBeNull();
  });
});

describeIf("online payment and WhatsApp messages", () => {
  let customer;
  let admin;
  let product;
  let address;
  let sent;
  const realFetch = global.fetch;
  const auth = (user) => ({ Authorization: `Bearer ${generateToken(user)}` });

  const place = (body) =>
    request(app)
      .post("/api/v1/customer/orders")
      .set(auth(customer))
      .send({ orderType: "DELIVERY", addressId: address.id, items: [{ productId: product.id, quantity: 2 }], ...body });
  const setStatus = (id, status) =>
    request(app).patch(`/api/v1/admin/orders/${id}/status`).set(auth(admin)).send({ status });
  const verify = (signature) =>
    request(app)
      .post("/api/v1/customer/payments/razorpay/verify")
      .set(auth(customer))
      .send({ razorpayOrderId: "order_test123", razorpayPaymentId: "pay_test123", razorpaySignature: signature });
  const messages = async (count) => {
    for (let i = 0; i < 40 && sent.length < count; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await pause(50);
    }
    await pause(150); // catch any extra message
    return sent;
  };

  beforeAll(async () => {
    await db.sequelize.sync({ force: true });
    customer = await db.User.create({ name: "Pay Buyer", email: "pay@test.com", role: "CUSTOMER", status: "ACTIVE" });
    admin = await db.User.create({ name: "Boss", email: "boss@test.com", role: "ADMIN", status: "ACTIVE" });
    product = await db.Product.create({ name: "Popper", slug: "popper", category: "ACCESSORIES", price: 100 });
    address = await db.Address.create({
      userId: customer.id, fullName: "Pay Buyer", phone: "9876543210", addressLine: "12 Baker Street",
      city: "Gwalior", state: "MP", pincode: "474009",
    });
  });

  beforeEach(() => {
    sent = [];
    process.env.WHATSAPP_ACCESS_TOKEN = "test-token";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "1234567890";
    process.env.WHATSAPP_STATUS_TEMPLATE = "order_status";
    process.env.WHATSAPP_ORDER_TEMPLATE = "order_confirmation";
    process.env.WHATSAPP_CLOUD_API_URL = "";
    global.fetch = jest.fn(async (url, options) => {
      sent.push({ url, body: JSON.parse(options.body) });
      return { ok: true, status: 200, json: async () => ({ messages: [{ id: "wamid.test" }] }) };
    });
  });

  afterAll(async () => {
    global.fetch = realFetch;
    for (const key of Object.keys(process.env).filter((k) => k.startsWith("WHATSAPP_"))) {
      process.env[key] = "";
    }
    await pause(300);
    await db.sequelize.close();
  });

  it("tells the website which features are on", async () => {
    expect((await request(app).get("/api/v1/config")).body.data).toMatchObject({ onlinePayment: true, whatsappUpdates: true });
    process.env.WHATSAPP_ACCESS_TOKEN = "";
    expect((await request(app).get("/api/v1/config")).body.data.whatsappUpdates).toBe(false);
  });

  it("sends a WhatsApp confirmation only to customers who ticked it", async () => {
    expect((await place({ paymentMethod: "COD" })).status).toBe(201);
    expect(await messages(0)).toHaveLength(0);

    const order = await place({ paymentMethod: "COD", whatsappOptIn: true });
    const [message] = await messages(1);
    expect(sent).toHaveLength(1);
    expect(message.url).toBe("https://graph.facebook.com/v27.0/1234567890/messages");
    expect(message.body.to).toBe("919876543210");
    expect(message.body.template.name).toBe("order_confirmation");
    expect(message.body.template.components[0].parameters.map((p) => p.text)).toEqual([
      "Pay Buyer", order.body.data.orderNumber, Number(order.body.data.totalAmount).toFixed(2),
    ]);
  });

  it("still places the order when WhatsApp fails", async () => {
    global.fetch = jest.fn(async () => { throw new Error("network down"); });
    expect((await place({ paymentMethod: "COD", whatsappOptIn: true })).status).toBe(201);
    await pause(200);
  });

  it("confirms an online order only after a valid payment, once", async () => {
    const created = await place({ paymentMethod: "RAZORPAY", whatsappOptIn: true });
    expect(created.status).toBe(201);
    const { id } = created.body.data;
    expect(await messages(0)).toHaveLength(0);
    expect((await setStatus(id, "CONFIRMED")).status).toBe(400);

    const start = () =>
      request(app).post("/api/v1/customer/payments/razorpay/create-order").set(auth(customer)).send({ orderId: id });
    const first = await start();
    expect(first.body.data).toMatchObject({ razorpayOrderId: "order_test123", amount: 24900, currency: "INR" });
    await start();
    expect(mockRazorpay.orders.create).toHaveBeenCalledTimes(1);

    expect((await verify("bad-signature")).status).toBe(400);
    expect((await db.Order.findByPk(id)).paymentStatus).toBe("PENDING");

    const hook = request(app)
      .post("/api/v1/webhooks/razorpay")
      .set("x-razorpay-signature", "good-hook")
      .send({ event: "payment.captured", payload: { payment: { entity: { id: "pay_test123", order_id: "order_test123" } } } });
    const [paid, hooked] = await Promise.all([verify("good-signature"), hook]);
    expect(paid.status).toBe(200);
    expect(hooked.status).toBe(200);

    const order = await db.Order.findByPk(id);
    expect([order.orderStatus, order.paymentStatus]).toEqual(["CONFIRMED", "PAID"]);
    expect(await db.OrderStatusHistory.count({ where: { orderId: id, newStatus: "CONFIRMED" } })).toBe(1);
    expect(await messages(1)).toHaveLength(1);

    // a later bad request cannot undo the payment
    await verify("bad-signature");
    expect((await db.Payment.findOne({ where: { orderId: id } })).paymentStatus).toBe("PAID");

    // the customer cannot cancel a paid order
    const cancel = await request(app).post(`/api/v1/customer/orders/${id}/cancel`).set(auth(customer)).send({});
    expect(cancel.status).toBe(400);
    expect(mockRazorpay.payments.refund).not.toHaveBeenCalled();

    // if the refund fails, the order is not cancelled
    mockRazorpay.payments.refund.mockRejectedValueOnce(new Error("gateway error"));
    expect((await setStatus(id, "CANCELLED")).status).toBe(400);
    expect((await db.Order.findByPk(id)).orderStatus).toBe("CONFIRMED");

    sent.length = 0;
    expect((await setStatus(id, "CANCELLED")).status).toBe(200);
    expect(mockRazorpay.payments.refund).toHaveBeenLastCalledWith("pay_test123", { amount: 24900 });
    const after = await db.Order.findByPk(id);
    expect([after.orderStatus, after.paymentStatus]).toEqual(["CANCELLED", "REFUNDED"]);
    const [status] = await messages(1);
    expect(status.body.template.name).toBe("order_status");
    expect(status.body.template.components[0].parameters[2].text).toBe("Cancelled");
  });
});
