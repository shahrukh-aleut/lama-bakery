const { connectionFromUrl } = require("../../src/config/dbConnection");

const url = "postgresql://owner:p%40ss@ep-example.neon.tech/shop?sslmode=require";

describe("database connection string", () => {
  it("reads host, credentials and verified SSL", () => {
    expect(connectionFromUrl({ NODE_ENV: "development", postgresql_api: url })).toEqual({
      host: "ep-example.neon.tech",
      port: 5432,
      database: "shop",
      username: "owner",
      password: "p@ss",
      ssl: { require: true, rejectUnauthorized: true },
    });
  });

  it("is ignored during tests so they cannot wipe a real database", () => {
    expect(connectionFromUrl({ NODE_ENV: "test", postgresql_api: url, DATABASE_URL: url })).toBeNull();
  });

  it("prefers DATABASE_URL and skips SSL for a local server", () => {
    const result = connectionFromUrl({
      DATABASE_URL: "postgres://a:b@localhost:5433/local",
      postgresql_api: url,
    });
    expect(result).toMatchObject({ host: "localhost", port: 5433, database: "local", ssl: false });
  });

  it("does not leak the value when it is invalid", () => {
    expect(() => connectionFromUrl({ postgresql_api: "secret-not-a-url" })).toThrow(/not a valid URL/);
  });

  it("returns null when nothing is set", () => {
    expect(connectionFromUrl({})).toBeNull();
  });
});
