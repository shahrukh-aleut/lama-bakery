"use strict";

const crypto = require("crypto");
const { hashPassword } = require("../utils/password");

module.exports = {
  async up(queryInterface) {
    const email = process.env.ADMIN_EMAIL || "admin@lamabakery.com";
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 12) {
      throw new Error("Set ADMIN_PASSWORD (at least 12 characters) in .env before creating the admin");
    }
    const name = process.env.ADMIN_NAME || "Lama Bakery Admin";
    const passwordHash = await hashPassword(password);

    const existing = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE email = :email",
      { replacements: { email }, type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    if (existing.length > 0) return;

    await queryInterface.bulkInsert("users", [
      {
        id: crypto.randomUUID(),
        name,
        email,
        phone: "9999999999",
        password_hash: passwordHash,
        google_id: null,
        role: "ADMIN",
        email_verified: true,
        status: "ACTIVE",
        failed_login_attempts: 0,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    const email = process.env.ADMIN_EMAIL || "admin@lamabakery.com";
    await queryInterface.bulkDelete("users", { email });
  },
};