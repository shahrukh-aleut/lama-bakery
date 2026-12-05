/**
 * Calls every route the API defines, and fails if a route is added without
 * being called here.
 */
const request = require("supertest");

jest.mock("../../src/config/razorpay", () => ({
  razorpay: {
    orders: { create: jest.fn(async () => ({ id: "order_all123" })) },
    payments: { refund: jest.fn(async () => ({ id: "rfnd_all1" })) },
  },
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
const emailService = require("../../src/services/email.service");
const { hashPassword } = require("../../src/utils/password");

const describeIf = RUN ? describe : describe.skip;

// Every route, read from the routers themselves.
const MOUNTS = {
  "/auth": "auth.routes",
  "/customer": "customer.routes",
  "/products": "product.routes",
  "/cart": "cart.routes",
  "/wishlist": "wishlist.routes",
  "/coupons": "coupon.routes",
  "/webhooks": "webhook.routes",
  "/admin": "admin.routes",
};
const routesOf = (router, prefix) =>
  router.stack
    .filter((layer) => layer.route)
    .flatMap((layer) =>
      Object.keys(layer.route.methods).map(
        (method) => `${method.toUpperCase()} ${prefix}${layer.route.path === "/" ? "" : layer.route.path}`
      )
    );

describeIf("every API endpoint", () => {
  const called = new Set();
  const ctx = {};

  // call("GET /cart", { token, params, body, status })
  const call = async (route, { token, params = {}, body, status = 200, query = "", headers = {} } = {}) => {
    const [method, template] = route.split(" ");
    const url = template.replace(/:(\w+)/g, (_, key) => params[key]);
    const base = ["/health", "/images/db/:id"].includes(template) ? "" : "/api/v1";
    let req = request(app)[method.toLowerCase()](`${base}${url}${query}`).set(headers);
    if (token) req = req.set("Authorization", `Bearer ${token}`);
    if (body) req = req.send(body);
    const res = await req;
    if (res.status !== status) {
      throw new Error(`${route}${query} returned ${res.status}, expected ${status}: ${JSON.stringify(res.body)}`);
    }
    called.add(route);
    return res.body.data;
  };

  beforeAll(async () => {
    await db.sequelize.sync({ force: true });
    await db.User.create({
      name: "Boss", email: "boss@all.com", role: "ADMIN", status: "ACTIVE",
      passwordHash: await hashPassword("Boss@Password123"),
    });
  });

  afterAll(async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await db.sequelize.close();
  });

  it("public and sign-in endpoints", async () => {
    await call("GET /health");
    await call("GET /config");

    let code;
    emailService.isConfigured = true;
    const otp = jest.spyOn(emailService, "sendLoginOtp").mockImplementation(async (to, value) => {
      code = value;
    });
    await call("POST /auth/otp/request", { body: { email: "all@test.com" } });
    const session = await call("POST /auth/otp/verify", { body: { email: "all@test.com", otp: code, name: "All Tester" } });
    otp.mockRestore();
    ctx.customer = session.token;
    ctx.customerId = session.user.id;
    await call("POST /auth/google", { body: { idToken: "not-a-real-token-value" }, status: process.env.FIREBASE_PROJECT_ID ? 401 : 500 });
    expect((await call("GET /auth/me", { token: ctx.customer })).email).toBe("all@test.com");
  });

  it("admin sign-in and password endpoints", async () => {
    const login = await call("POST /admin/auth/login", { body: { email: "boss@all.com", password: "Boss@Password123" } });
    expect(login.user.passwordHash).toBeUndefined();
    let resetToken;
    const mail = jest.spyOn(emailService, "sendPasswordResetEmail").mockImplementation(async (to, token) => {
      resetToken = token;
    });
    await call("POST /admin/auth/forgot-password", { body: { email: "boss@all.com" } });
    mail.mockRestore();
    await call("POST /admin/auth/reset-password", {
      body: { token: resetToken, password: "Boss@Password456", confirmPassword: "Boss@Password456" },
    });
    const again = await call("POST /admin/auth/login", { body: { email: "boss@all.com", password: "Boss@Password456" } });
    ctx.admin = again.token;
    await call("POST /admin/auth/change-password", {
      token: ctx.admin, body: { currentPassword: "Boss@Password456", newPassword: "Boss@Password789" },
    });
    await call("GET /admin/customers", { token: ctx.customer, status: 403 });
  });

  it("admin product endpoints, visible on the shop", async () => {
    const token = ctx.admin;
    const cake = await call("POST /admin/products", {
      token, status: 201,
      body: { name: "All Cake", category: "CAKES", variants: [{ weightGrams: 454, price: 500 }] },
    });
    ctx.cakeId = cake.id;
    ctx.variantId = cake.variants[0].id;
    const item = await call("POST /admin/products", {
      token, status: 201, body: { name: "All Candle", category: "ACCESSORIES", price: 90 },
    });
    ctx.itemId = item.id;

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(app)
      .post(`/api/v1/admin/products/${item.id}/images`)
      .set("Authorization", `Bearer ${token}`)
      .attach("images", png, { filename: "a.png", contentType: "image/png" })
      .attach("images", png, { filename: "b.png", contentType: "image/png" });
    expect(upload.status).toBe(201);
    called.add("POST /admin/products/:id/images");

    // photos larger than 100 KB are refused with a clear message
    const tooBig = await request(app)
      .post(`/api/v1/admin/products/${item.id}/images`)
      .set("Authorization", `Bearer ${token}`)
      .attach("images", Buffer.alloc(100 * 1024 + 1, 1), { filename: "big.jpg", contentType: "image/jpeg" });
    expect(tooBig.status).toBe(400);
    expect(tooBig.body.message).toBe("Each photo must be 100 KB or smaller");
    const [first, second] = upload.body.data;
    await call("GET /images/db/:id", { params: { id: first.id } });
    await call("PATCH /admin/products/:id/images/:imageId/primary", { token, params: { id: item.id, imageId: second.id } });
    await call("DELETE /admin/products/:id/images/:imageId", { token, params: { id: item.id, imageId: first.id } });

    await call("PUT /admin/products/:id", { token, params: { id: item.id }, body: { price: 95, description: "Tall candle" } });
    const extra = await call("POST /admin/products/:id/variants", {
      token, status: 201, params: { id: cake.id }, body: { weightGrams: 907, price: 900 },
    });
    await call("POST /admin/products/:id/variants", { token, status: 422, params: { id: cake.id }, body: { weightGrams: "x" } });
    await call("PUT /admin/products/variants/:variantId", { token, params: { variantId: extra.id }, body: { price: 950 } });
    await call("DELETE /admin/products/variants/:variantId", { token, params: { variantId: extra.id } });
    await call("PATCH /admin/products/:id/status", { token, status: 422, params: { id: item.id }, body: {} });
    await call("PATCH /admin/products/:id/status", { token, params: { id: item.id }, body: { isActive: true } });
    expect((await call("GET /admin/products", { token, query: "?limit=50" })).length).toBe(2);

    // what the admin uploaded is what shoppers get
    const shop = await call("GET /products", { query: "?category=ACCESSORIES" });
    expect(shop[0]).toMatchObject({ name: "All Candle" });
    expect(shop[0].images[0].imageUrl).toBe(`/images/db/${second.id}`);
    expect(Number(shop[0].price)).toBe(95);
    ctx.itemSlug = shop[0].slug;
    await call("GET /products/categories");
    await call("GET /products/:slug", { params: { slug: ctx.itemSlug } });
    await call("GET /products", { query: "?sort=price_asc&minPrice=1&maxPrice=1000&search=all" });
  });

  it("admin coupon endpoints", async () => {
    const token = ctx.admin;
    const coupon = await call("POST /admin/coupons", {
      token, status: 201,
      body: { code: "ALL10", discountType: "PERCENTAGE", discountValue: 10, expiryDate: new Date(Date.now() + 864e5).toISOString() },
    });
    ctx.couponId = coupon.id;
    await call("PUT /admin/coupons/:id", { token, params: { id: coupon.id }, body: { discountValue: 15 } });
    const offers = () => call("GET /coupons/available", { token: ctx.customer });
    expect(await offers()).toEqual([expect.objectContaining({ code: "ALL10", discountValue: "15.00" })]);
    expect((await offers())[0].usedCount).toBeUndefined();
    const change = (body, status) => call("PUT /admin/coupons/:id", { token, status, params: { id: coupon.id }, body });
    await change({ discountValue: 150 }, 400);
    await change({ expiryDate: new Date(Date.now() - 864e5 * 400).toISOString() }, 400);
    // switching it off hides it, and does not reset other settings
    await change({ maximumDiscount: 50, minimumOrderAmount: 5 });
    await change({ isActive: false });
    expect(await offers()).toHaveLength(0);
    await change({ isActive: true, maximumDiscount: null });
    const again = (await offers()).find((offer) => offer.code === "ALL10"); // same-second coupons have no fixed order on MySQL
    expect([again.minimumOrderAmount, again.maximumDiscount]).toEqual(["5.00", null]);
    await change({ minimumOrderAmount: 0 });
    expect(await call("GET /admin/coupons", { token, query: "?isActive=false" })).toHaveLength(0);
    expect(await call("GET /admin/coupons", { token, query: "?isActive=true" })).toHaveLength(1);
  });

  it("cart and wishlist endpoints", async () => {
    const token = ctx.customer;
    const cart = await call("POST /cart/items", { token, status: 201, body: { productId: ctx.itemId, quantity: 2 } });
    const line = cart.items[0].id;
    await call("PUT /cart/items/:id", { token, params: { id: line }, body: { quantity: 3 } });
    await call("GET /cart", { token });
    await call("DELETE /cart/items/:id", { token, params: { id: line } });
    await call("DELETE /cart/clear", { token });

    await call("POST /wishlist/:productId", { token, status: 201, params: { productId: ctx.cakeId } });
    await call("POST /wishlist/:productId", { token, status: 201, params: { productId: ctx.itemId } });
    expect(await call("GET /wishlist", { token })).toHaveLength(2);
    await call("DELETE /wishlist/:productId", { token, params: { productId: ctx.itemId } });
    await call("POST /wishlist/:productId/move-to-cart", { token, params: { productId: ctx.cakeId } });
    await call("POST /coupons/validate", { token, body: { code: "ALL10", subtotal: 500 } });
  });

  it("customer profile and address endpoints", async () => {
    const token = ctx.customer;
    await call("PUT /customer/profile", { token, body: { name: "All Tester", phone: "9876543210" } });
    const home = {
      fullName: "All Tester", phone: "9876543210", addressLine: "12 Baker Street", city: "Gwalior", state: "MP", pincode: "474009",
    };
    const first = await call("POST /customer/addresses", { token, status: 201, body: home });
    const second = await call("POST /customer/addresses", { token, status: 201, body: { ...home, addressLine: "34 Cake Road" } });
    await call("PUT /customer/addresses/:id", { token, params: { id: second.id }, body: { landmark: "Near park" } });
    await call("PATCH /customer/addresses/:id/default", { token, params: { id: second.id } });
    await call("DELETE /customer/addresses/:id", { token, params: { id: first.id } });
    const addresses = await call("GET /customer/addresses", { token });
    expect(addresses).toHaveLength(1);
    ctx.addressId = addresses[0].id;
    const profile = await call("GET /customer/profile", { token });
    expect(profile).toMatchObject({ email: "all@test.com", phone: "9876543210" });
  });

  it("order, payment and notification endpoints", async () => {
    const token = ctx.customer;
    await call("POST /customer/orders/quote", { token, body: { orderType: "DELIVERY", couponCode: "ALL10" } });
    const cash = await call("POST /customer/orders", {
      token, status: 201, body: { orderType: "DELIVERY", addressId: ctx.addressId, paymentMethod: "COD", couponCode: "ALL10" },
    });
    expect(Number(cash.discountAmount)).toBeGreaterThan(0);
    expect(await call("GET /coupons/available", { token })).toHaveLength(0); // used once, per-customer limit
    ctx.cashId = cash.id;
    await call("GET /customer/orders", { token });
    await call("GET /customer/orders/:id", { token, params: { id: cash.id } });

    const online = await call("POST /customer/orders", {
      token, status: 201,
      body: { orderType: "PICKUP", paymentMethod: "RAZORPAY", items: [{ productId: ctx.itemId, quantity: 1 }] },
    });
    await call("POST /customer/payments/razorpay/create-order", { token, status: 201, body: { orderId: online.id } });
    await call("POST /webhooks/razorpay", {
      status: 401, headers: { "x-razorpay-signature": "wrong" }, body: { event: "payment.captured" },
    });
    await call("POST /customer/payments/razorpay/verify", {
      token, body: { razorpayOrderId: "order_all123", razorpayPaymentId: "pay_all123", razorpaySignature: "good-signature" },
    });
    await call("GET /customer/payments/:orderId", { token, params: { orderId: online.id } });
    const payments = await call("GET /admin/payments", { token: ctx.admin });
    await call("POST /admin/payments/:id/refund", { token: ctx.admin, params: { id: payments[0].id } });

    const extra = await call("POST /customer/orders", {
      token, status: 201,
      body: { orderType: "PICKUP", paymentMethod: "COD", items: [{ productId: ctx.itemId, quantity: 1 }] },
    });
    await call("POST /customer/orders/:id/cancel", { token, params: { id: extra.id }, body: { reason: "changed mind" } });

    await new Promise((resolve) => setTimeout(resolve, 400));
    const notes = await call("GET /customer/notifications", { token });
    expect(notes.length).toBeGreaterThan(0);
    await call("PATCH /customer/notifications/:id/read", { token, params: { id: notes[0].id } });
    await call("PATCH /customer/notifications/:id/read", { token, status: 404, params: { id: ctx.cakeId } });
    await call("PATCH /customer/notifications/read-all", { token });
  });

  it("admin sees orders, customers, dashboard and activity", async () => {
    const token = ctx.admin;
    const orders = await call("GET /admin/orders", { token, query: "?limit=10" });
    expect(orders.find((o) => o.id === ctx.cashId).user.email).toBe("all@test.com");
    await call("GET /admin/orders/:id", { token, params: { id: ctx.cashId } });
    await call("PATCH /admin/orders/:id/status", { token, params: { id: ctx.cashId }, body: { status: "CONFIRMED" } });

    const customers = await call("GET /admin/customers", { token, query: "?search=all&page=1&limit=10" });
    expect(customers[0].email).toBe("all@test.com");
    expect(customers[0].passwordHash).toBeUndefined();
    expect(customers[0].orderCount).toBe(3);
    const detail = await call("GET /admin/customers/:id", { token, params: { id: ctx.customerId } });
    expect(detail.addresses).toHaveLength(1);
    expect(detail.recentOrders.length).toBe(3);
    await call("GET /admin/customers/:id/orders", { token, params: { id: ctx.customerId }, query: "?limit=5" });
    await call("PATCH /admin/customers/:id/status", { token, params: { id: ctx.customerId }, body: { status: "BLOCKED" } });
    await call("GET /cart", { token: ctx.customer, status: 403 });
    await call("PATCH /admin/customers/:id/status", { token, params: { id: ctx.customerId }, body: { status: "ACTIVE" } });

    const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
    for (const days of [7, 30, 90, 365]) {
      // eslint-disable-next-line no-await-in-loop
      const dash = await call("GET /admin/dashboard/summary", { token, query: `?days=${days}` });
      expect(dash.series).toHaveLength(days === 365 ? 12 : days);
      expect(dash.series[dash.series.length - 1].date.slice(0, 7)).toBe(today.slice(0, 7));
      // three orders, one of them cancelled
      expect(dash.totals).toMatchObject({ orders: 2, customers: 1, newCustomers: 1 });
      // the cash order is not delivered yet, the online one was refunded, one was cancelled
      expect(dash.totals.revenue).toBe(0);
      expect(dash.series.reduce((n, r) => n + r.orders, 0)).toBe(dash.totals.orders);
      expect(dash.topProducts.length).toBeGreaterThan(0);
      expect(dash.categories.length).toBeGreaterThan(0);
      expect(dash.recentOrders.length).toBe(3);
    }
    expect((await call("GET /admin/dashboard/summary", { token, query: "?days=999999" })).range.days).toBe(30);
    for (const text of ["all@test", "All Tester", "98765"]) {
      // eslint-disable-next-line no-await-in-loop
      expect(await call("GET /admin/orders", { token, query: `?search=${encodeURIComponent(text)}` })).toHaveLength(3);
    }
    expect(await call("GET /admin/orders", { token, query: "?search=nobody-here" })).toHaveLength(0);
    await call("GET /admin/dashboard/overview", { token });
    for (const group of ["day", "week", "month", "year"]) {
      // eslint-disable-next-line no-await-in-loop
      await call("GET /admin/dashboard/sales", { token, query: `?group=${group}` });
    }
    await call("GET /admin/dashboard/revenue", { token, query: "?days=7" });
    await call("GET /admin/dashboard/top-products", { token });
    await call("GET /admin/dashboard/top-categories", { token });
    await call("GET /admin/dashboard/recent-orders", { token });
    await call("GET /admin/activity-logs", { token, query: "?page=1&limit=5" });
    await call("DELETE /admin/coupons/:id", { token, params: { id: ctx.couponId } }).catch(async (err) => {
      throw err;
    });
    await call("DELETE /admin/products/:id", { token, params: { id: ctx.itemId } });
    await call("GET /products/:slug", { status: 404, params: { slug: ctx.itemSlug } });
  });

  it("rejects other websites but allows the website and the API docs", async () => {
    const from = (origin) => request(app).get("/api/v1/products").set("Origin", origin);
    const blocked = await from("https://evil.example");
    expect(blocked.status).toBe(403);
    expect(blocked.body.message).toMatch(/not allowed/i);
    const site = await from("http://localhost:5173");
    expect(site.status).toBe(200);
    expect(site.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    const docs = await request(app).get("/api/v1/products").set("Host", "api.example").set("Origin", "https://api.example");
    expect(docs.status).toBe(200);
  });

  it("covers every route the API defines", () => {
    const defined = [
      "GET /health",
      "GET /config",
      "GET /images/db/:id",
      ...Object.entries(MOUNTS).flatMap(([prefix, file]) =>
        routesOf(require(`../../src/routes/${file}`), prefix)
      ),
    ];
    expect(defined.filter((route) => !called.has(route))).toEqual([]);
    expect(defined.length).toBeGreaterThan(70);
  });
});
