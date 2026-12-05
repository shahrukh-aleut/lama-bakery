"use strict";

const crypto = require("crypto");

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 90);

    await queryInterface.bulkInsert("coupons", [
      {
        id: crypto.randomUUID(),
        code: "WELCOME10",
        discount_type: "PERCENTAGE",
        discount_value: 10,
        minimum_order_amount: 500,
        maximum_discount: 200,
        usage_limit: 1000,
        per_user_limit: 1,
        used_count: 0,
        start_date: now,
        expiry_date: expiry,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: crypto.randomUUID(),
        code: "FLAT100",
        discount_type: "FIXED",
        discount_value: 100,
        minimum_order_amount: 799,
        maximum_discount: null,
        usage_limit: 500,
        per_user_limit: 2,
        used_count: 0,
        start_date: now,
        expiry_date: expiry,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("coupons", { code: ["WELCOME10", "FLAT100"] });
  },
};