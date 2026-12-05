const db = require("../../src/models");
const { runPendingMigrations } = require("../../src/utils/migrateOnStart");

// Runs against the throwaway PostgreSQL used by the tests (schema reset is PostgreSQL syntax).
const run = process.env.RUN_DB_TESTS === "true" && db.sequelize.getDialect() === "postgres" ? describe : describe.skip;

run("creating the tables at start-up", () => {
  afterAll(() => db.sequelize.close());

  it("builds an empty database, and does nothing the second time", async () => {
    await db.sequelize.query("DROP SCHEMA public CASCADE");
    await db.sequelize.query("CREATE SCHEMA public");

    const first = await runPendingMigrations(db.sequelize);
    expect(first.length).toBeGreaterThanOrEqual(16);

    const tables = (await db.sequelize.getQueryInterface().showAllTables()).map((t) => t.tableName || t);
    for (const name of ["users", "products", "orders", "order_items", "coupons", "product_image_files", "order_counters", "SequelizeMeta"]) {
      expect(tables).toContain(name);
    }
    const [recorded] = await db.sequelize.query('SELECT name FROM "SequelizeMeta"');
    expect(recorded).toHaveLength(first.length);

    expect(await runPendingMigrations(db.sequelize)).toEqual([]);
  });

});
