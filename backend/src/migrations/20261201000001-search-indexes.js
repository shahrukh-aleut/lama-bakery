"use strict";

// Indexes for the admin search boxes and lists. Trigram indexes let "contains"
// searches (ILIKE '%text%') use an index; plain indexes cover filters and sorting.
const TRIGRAM = [
  ["users_name_trgm", "users", "name"],
  ["users_email_trgm", "users", "email"],
  ["users_phone_trgm", "users", "phone"],
  ["orders_order_number_trgm", "orders", "order_number"],
  ["products_name_trgm", "products", "name"],
  ["coupons_code_trgm", "coupons", "code"],
];
const PLAIN = [
  ["users_role_created_at", "users", "role, created_at DESC"],
  ["products_category_created_at", "products", "category, created_at DESC"],
  ["order_items_product_id", "order_items", "product_id"],
];

module.exports = {
  async up(queryInterface) {
    const { sequelize } = queryInterface;
    if (sequelize.getDialect() === "mysql") {
      // MySQL has no trigram indexes; its default LIKE search is case-insensitive
      // and these small tables do not need one. Only the plain indexes are added.
      for (const [name, table, columns] of PLAIN) {
        const fields = columns.split(",").map((c) => c.trim().split(" ")[0]);
        // eslint-disable-next-line no-await-in-loop
        await queryInterface.addIndex(table, fields, { name }).catch((err) => {
          if (!/Duplicate key name/i.test(err.message)) throw err;
        });
      }
      return;
    }
    await sequelize.transaction(async (transaction) => {
      await sequelize.query("CREATE EXTENSION IF NOT EXISTS pg_trgm", { transaction });
      for (const [name, table, column] of TRIGRAM) {
        // eslint-disable-next-line no-await-in-loop
        await sequelize.query(`CREATE INDEX IF NOT EXISTS ${name} ON ${table} USING gin (${column} gin_trgm_ops)`, { transaction });
      }
      for (const [name, table, columns] of PLAIN) {
        // eslint-disable-next-line no-await-in-loop
        await sequelize.query(`CREATE INDEX IF NOT EXISTS ${name} ON ${table} (${columns})`, { transaction });
      }
    });
  },

  async down(queryInterface) {
    if (queryInterface.sequelize.getDialect() === "mysql") {
      for (const [name, table] of PLAIN) {
        // eslint-disable-next-line no-await-in-loop
        await queryInterface.removeIndex(table, name).catch(() => {});
      }
      return;
    }
    for (const [name] of [...TRIGRAM, ...PLAIN]) {
      // eslint-disable-next-line no-await-in-loop
      await queryInterface.sequelize.query(`DROP INDEX IF EXISTS ${name}`);
    }
  },
};
