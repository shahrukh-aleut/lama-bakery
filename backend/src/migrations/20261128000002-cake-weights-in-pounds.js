"use strict";

// Cakes are sold by the pound: 1, 2 and 3 Pound. Weights stay stored in grams
// (454, 907, 1361). Past orders are not changed.
module.exports = {
  async up(queryInterface) {
    const { sequelize } = queryInterface;
    // This only converts cakes already stored with the old weights. A new MySQL
    // database starts empty (the seeder adds pound weights directly).
    if (sequelize.getDialect() !== "postgres") return;
    await sequelize.transaction(async (transaction) => {
      // 500 g becomes 1 Pound and 1 kg becomes 2 Pound, keeping their prices.
      for (const [from, to] of [[500, 454], [1000, 907]]) {
        // eslint-disable-next-line no-await-in-loop
        await sequelize.query(
          `UPDATE product_variants v SET weight_grams = ${to}, updated_at = NOW()
           WHERE v.weight_grams = ${from}
             AND NOT EXISTS (SELECT 1 FROM product_variants o
                             WHERE o.product_id = v.product_id AND o.weight_grams = ${to})`,
          { transaction }
        );
      }

      // Adds 3 Pound where 1 and 2 Pound exist. Starting price: one more step of
      // the same size (499, 899 -> 1299). The admin should review it.
      await sequelize.query(
        `INSERT INTO product_variants (id, product_id, weight_grams, price, is_active, created_at, updated_at)
         SELECT gen_random_uuid(), two.product_id, 1361,
                two.price + GREATEST(two.price - one.price, 0), two.is_active, NOW(), NOW()
         FROM product_variants two
         JOIN product_variants one ON one.product_id = two.product_id AND one.weight_grams = 454
         WHERE two.weight_grams = 907
           AND NOT EXISTS (SELECT 1 FROM product_variants three
                           WHERE three.product_id = two.product_id AND three.weight_grams = 1361)`,
        { transaction }
      );
    });
  },

  // Restores the old weights. The 3 Pound variants are kept, because carts may use them.
  async down(queryInterface) {
    const { sequelize } = queryInterface;
    if (sequelize.getDialect() !== "postgres") return;
    await sequelize.query("UPDATE product_variants SET weight_grams = 500 WHERE weight_grams = 454");
    await sequelize.query("UPDATE product_variants SET weight_grams = 1000 WHERE weight_grams = 907");
  },
};
