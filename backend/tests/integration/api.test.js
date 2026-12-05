const request = require("supertest");

// The suite makes more sign-in calls than the per-IP limit allows.
jest.mock("../../src/middlewares/rateLimiter", () => {
  const pass = (req, res, next) => next();
  return { generalLimiter: pass, authLimiter: pass, writeLimiter: pass };
});

const RUN = process.env.RUN_DB_TESTS === "true";
const app = require("../../src/app");
const db = require("../../src/models");
const { hashPassword } = require("../../src/utils/password");
const emailService = require("../../src/services/email.service");

const describeIf = RUN ? describe : describe.skip;

describeIf("Lama Bakery API integration", () => {
  let adminToken;
  let customerToken;
  let cakeId;
  let cakeVariantId;
  let accessoryId;

  const j = (res) => res.body;

  beforeAll(async () => {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ force: true });

    await db.User.create({
      name: "Admin",
      email: "admin@test.com",
      passwordHash: await hashPassword("Test-Only-Admin-1!"),
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: true,
    });

    const cake = await db.Product.create({
      name: "Test Chocolate Cake",
      slug: "test-chocolate-cake",
      category: "CAKES",
      isActive: true,
    });
    cakeId = cake.id;
    const variant = await db.ProductVariant.create({
      productId: cake.id,
      weightGrams: 500,
      price: 449,
      sku: "TC-500",
      isActive: true,
    });
    cakeVariantId = variant.id;

    const acc = await db.Product.create({
      name: "Test Candle",
      slug: "test-candle",
      category: "ACCESSORIES",
      price: 99,
      isActive: true,
    });
    accessoryId = acc.id;

    await db.Coupon.create({
      code: "WELCOME10",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minimumOrderAmount: 0,
      perUserLimit: 1,
      startDate: new Date(Date.now() - 1000),
      expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      isActive: true,
    });
  });

  afterAll(async () => {
    await db.sequelize.close();
  });

  it("admin login returns a token", async () => {
    const res = await request(app)
      .post("/api/v1/admin/auth/login")
      .send({ email: "admin@test.com", password: "Test-Only-Admin-1!" });
    expect(res.status).toBe(200);
    expect(j(res).data.token).toBeDefined();
    adminToken = j(res).data.token;
  });

  it("rejects admin access without token", async () => {
    const res = await request(app).get("/api/v1/admin/customers");
    expect(res.status).toBe(401);
  });

  // Stands in for the inbox: captures the code instead of emailing it.
  const requestCode = async (email) => {
    let code;
    emailService.isConfigured = true;
    const spy = jest.spyOn(emailService, "sendLoginOtp").mockImplementation(async (to, otp) => {
      code = otp;
    });
    const res = await request(app).post("/api/v1/auth/otp/request").send({ email });
    spy.mockRestore();
    return { res, code };
  };
  const verify = (body) => request(app).post("/api/v1/auth/otp/verify").send(body);

  it("customer signs up and logs in with an email OTP", async () => {
    const { res, code } = await requestCode("cust@test.com");
    expect(res.status).toBe(200);
    expect(JSON.stringify(j(res))).not.toContain(code);

    const wrong = code === "000000" ? "111111" : "000000";
    expect((await verify({ email: "cust@test.com", otp: wrong })).status).toBe(401);

    const login = await verify({ email: "cust@test.com", otp: code, name: "Cust One" });
    expect(login.status).toBe(200);
    expect(j(login).data.isNewUser).toBe(true);
    expect(j(login).data.user.role).toBe("CUSTOMER");
    customerToken = j(login).data.token;

    const stored = await db.User.unscoped().findOne({ where: { email: "cust@test.com" } });
    expect(stored.passwordHash).toBeNull();
  });

  it("does not accept the same OTP twice", async () => {
    await db.LoginOtp.destroy({ where: {} });
    const { code } = await requestCode("cust@test.com");
    const first = await verify({ email: "cust@test.com", otp: code });
    expect(first.status).toBe(200);
    expect(j(first).data.isNewUser).toBe(false);
    expect((await verify({ email: "cust@test.com", otp: code })).status).toBe(401);
  });

  it("enforces the resend cooldown", async () => {
    expect((await requestCode("wait@test.com")).res.status).toBe(200);
    expect((await requestCode("wait@test.com")).res.status).toBe(429);
  });

  it("locks the code after 5 wrong attempts", async () => {
    const { code } = await requestCode("guess@test.com");
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      expect((await verify({ email: "guess@test.com", otp: wrong })).status).toBe(401);
    }
    expect((await verify({ email: "guess@test.com", otp: code })).status).toBe(429);
  });

  it("rejects an expired OTP", async () => {
    const { code } = await requestCode("late@test.com");
    await db.LoginOtp.update(
      { expiresAt: new Date(Date.now() - 1000) },
      { where: { email: "late@test.com" } }
    );
    expect((await verify({ email: "late@test.com", otp: code })).status).toBe(401);
  });

  it("does not let an admin log in with an OTP", async () => {
    const { code } = await requestCode("admin@test.com");
    expect((await verify({ email: "admin@test.com", otp: code })).status).toBe(403);
  });

  it("has no customer password login", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "cust@test.com", password: "StrongPass@123" });
    expect(res.status).toBe(404);
  });

  it("refuses to store a password for a customer", async () => {
    await expect(
      db.User.create({ name: "No Pass", email: "nopass@test.com", passwordHash: "x", role: "CUSTOMER" })
    ).rejects.toThrow();
  });

  it("lists products", async () => {
    const res = await request(app).get("/api/v1/products?category=CAKES");
    expect(res.status).toBe(200);
    expect(j(res).data.length).toBeGreaterThan(0);
  });

  it("adds cake (variant) and accessory to cart", async () => {
    const cake = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: cakeId, productVariantId: cakeVariantId, quantity: 2 });
    expect(cake.status).toBe(201);

    const acc = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: accessoryId, quantity: 3 });
    expect(acc.status).toBe(201);
    expect(j(acc).data.subtotal).toBeGreaterThan(0);
  });

  it("returns the product photo in the cart", async () => {
    await db.ProductImage.create({ productId: accessoryId, imageUrl: "/images/accessory/test.jpeg" });
    const res = await request(app).get("/api/v1/cart").set("Authorization", `Bearer ${customerToken}`);
    const candle = j(res).data.items.find((i) => i.productId === accessoryId);
    expect(candle.product.imageUrl).toBe("/images/accessory/test.jpeg");
  });

  it("quotes the cart without placing an order", async () => {
    const res = await request(app)
      .post("/api/v1/customer/orders/quote")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ orderType: "DELIVERY", couponCode: "welcome10" });
    expect(res.status).toBe(200);
    const { subtotal, discountAmount, deliveryCharge, totalAmount } = j(res).data;
    expect(subtotal).toBe(1195); // 2 x 449 + 3 x 99
    expect(discountAmount).toBe(119.5);
    expect(totalAmount).toBe(subtotal - discountAmount + deliveryCharge);
    expect(await db.Order.count()).toBe(0);
  });

  it("stores an uploaded photo in the database, serves it and removes it", async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    const created = await request(app)
      .post("/api/v1/admin/products")
      .set(auth)
      .send({ name: "Upload Balloon", category: "ACCESSORIES", price: 150 });
    expect(created.status).toBe(201);
    const { id } = j(created).data;

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(app)
      .post(`/api/v1/admin/products/${id}/images`)
      .set(auth)
      .attach("images", png, { filename: "../../evil.html", contentType: "image/png" });
    expect(upload.status).toBe(201);
    const image = j(upload).data[0];
    expect(image.imageUrl).toBe(`/images/db/${image.id}`);

    const stored = await db.ProductImageFile.findByPk(image.id);
    expect(Buffer.compare(stored.data, png)).toBe(0);

    const served = await request(app).get(image.imageUrl);
    expect(served.status).toBe(200);
    expect(served.headers["content-type"]).toBe("image/png");
    expect(served.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    expect(Buffer.compare(served.body, png)).toBe(0);

    const price = await request(app).put(`/api/v1/admin/products/${id}`).set(auth).send({ price: 175 });
    expect(Number(j(price).data.price)).toBe(175);

    const removed = await request(app)
      .delete(`/api/v1/admin/products/${id}/images/${image.id}`)
      .set(auth);
    expect(removed.status).toBe(200);
    expect(await db.ProductImageFile.findByPk(image.id)).toBeNull();
    expect((await request(app).get(image.imageUrl)).status).toBe(404);
    expect((await request(app).get("/images/db/not-a-uuid")).status).toBe(422);
  });

  it("creates an address", async () => {
    const res = await request(app)
      .post("/api/v1/customer/addresses")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        fullName: "Cust One",
        phone: "9876543210",
        addressLine: "12 Baker Street",
        city: "Mumbai",
        state: "MH",
        pincode: "400001",
        addressType: "HOME",
        isDefault: true,
      });
    expect(res.status).toBe(201);
  });

  let orderId;
  it("places a COD delivery order", async () => {
    const addresses = await request(app)
      .get("/api/v1/customer/addresses")
      .set("Authorization", `Bearer ${customerToken}`);
    const addressId = j(addresses).data[0].id;

    const res = await request(app)
      .post("/api/v1/customer/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        orderType: "DELIVERY",
        addressId,
        paymentMethod: "COD",
        couponCode: "WELCOME10",
      });
    expect(res.status).toBe(201);
    expect(Number(j(res).data.totalAmount)).toBeGreaterThan(0);
    orderId = j(res).data.id;
  });

  it("customer sees own order", async () => {
    const res = await request(app)
      .get(`/api/v1/customer/orders/${orderId}`)
      .set("Authorization", `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(j(res).data.id).toBe(orderId);
  });

  it("admin updates order status with valid transition", async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "CONFIRMED" });
    expect(res.status).toBe(200);
    expect(j(res).data.orderStatus).toBe("CONFIRMED");
  });

  it("rejects invalid status transition", async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "OUT_FOR_DELIVERY" });
    expect(res.status).toBe(400);
  });

  it("lists orders for the admin and marks delivered COD orders paid", async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    const list = await request(app).get("/api/v1/admin/orders?status=CONFIRMED").set(auth);
    expect(list.status).toBe(200);
    const order = j(list).data.find((o) => o.id === orderId);
    expect(order.user.email).toBe("cust@test.com");
    expect(order.addressSnapshot.pincode).toBe("400001");
    expect(order.items.length).toBeGreaterThan(0);

    let last;
    for (const status of ["PROCESSING", "READY_FOR_DELIVERY", "OUT_FOR_DELIVERY", "DELIVERED"]) {
      // eslint-disable-next-line no-await-in-loop
      last = await request(app).patch(`/api/v1/admin/orders/${orderId}/status`).set(auth).send({ status });
      expect(last.status).toBe(200);
      expect(j(last).data.paymentStatus).toBe(status === "DELIVERED" ? "PAID" : "PENDING");
    }
  });

  it("lets the admin change the main photo and switch a weight off", async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    await db.ProductImage.create({ productId: cakeId, imageUrl: "/images/cake/a-test.webp", displayOrder: 0, isPrimary: true });
    const second = await db.ProductImage.create({ productId: cakeId, imageUrl: "/images/cake/b-test.webp", displayOrder: 1 });

    const main = await request(app)
      .patch(`/api/v1/admin/products/${cakeId}/images/${second.id}/primary`)
      .set(auth);
    expect(main.status).toBe(200);
    const images = await db.ProductImage.findAll({ where: { productId: cakeId }, order: [["displayOrder", "ASC"]] });
    expect(images.map((i) => [i.id === second.id, i.isPrimary])).toEqual([[true, true], [false, false]]);

    const off = await request(app)
      .put(`/api/v1/admin/products/variants/${cakeVariantId}`)
      .set(auth)
      .send({ isActive: false });
    expect(off.status).toBe(200);
    const shop = await request(app).get("/api/v1/products/test-chocolate-cake");
    expect(j(shop).data.variants).toEqual([]);
    await db.ProductVariant.update({ isActive: true }, { where: { id: cakeVariantId } });
  });

  it("returns dashboard overview", async () => {
    const res = await request(app)
      .get("/api/v1/admin/dashboard/overview")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(j(res).data.totalOrders).toBeGreaterThan(0);
  });

  it("prevents coupon reuse beyond per-user limit", async () => {
    const cart = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: cakeId, productVariantId: cakeVariantId, quantity: 1 });
    expect(cart.status).toBe(201);

    const res = await request(app)
      .post("/api/v1/customer/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ orderType: "PICKUP", paymentMethod: "COD", couponCode: "WELCOME10" });
    expect(res.status).toBe(400);
  });
});