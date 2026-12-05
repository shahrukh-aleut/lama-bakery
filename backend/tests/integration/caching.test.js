const request = require("supertest");
const app = require("../../src/app");
const db = require("../../src/models");

const run = process.env.RUN_DB_TESTS === "true" ? describe : describe.skip;

run("caching headers", () => {
  // tests always run against a throwaway database (see config/dbConnection)
  beforeAll(() => db.sequelize.sync({ force: true }), 30000);
  afterAll(() => db.sequelize.close());

  const headersOf = async (url) => (await request(app).get(url)).headers;

  it.each(["/api/v1/products?category=CAKES", "/api/v1/products/categories", "/api/v1/config"])(
    "lets the CDN keep %s for a short time",
    async (url) => {
      const res = await request(app).get(url).set("Origin", "http://localhost:5173");
      expect(res.status).toBe(200);
      expect(res.headers["vercel-cdn-cache-control"]).toBe("max-age=30, stale-while-revalidate=60");
      // the visitor's browser itself must not hold on to old data
      expect(res.headers["cache-control"]).toBe("public, max-age=0, must-revalidate");
      // a copy made for one website must not be served to another
      expect(res.headers.vary).toContain("Origin");
    }
  );

  it.each([
    "/api/v1/customer/profile",
    "/api/v1/cart",
    "/api/v1/coupons/available",
    "/api/v1/admin/dashboard/summary",
    "/api/v1/admin/customers",
    "/health",
  ])("never marks %s as shareable", async (url) => {
    const headers = await headersOf(url);
    expect(headers["vercel-cdn-cache-control"]).toBeUndefined();
    expect(headers["cache-control"] || "").not.toContain("public");
  });

  it("still serves the API documentation", async () => {
    const res = await request(app).get("/api-docs/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Lama Bakery API Docs");
    expect((await request(app).get("/api-docs/swagger-ui.css")).status).toBe(200);
  });
});
