"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      phone: { type: Sequelize.STRING(20) },
      password_hash: { type: Sequelize.TEXT },
      google_id: { type: Sequelize.STRING(255), unique: true },
      profile_image: { type: Sequelize.TEXT },
      role: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "CUSTOMER" },
      email_verified: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "ACTIVE" },
      email_verification_token: { type: Sequelize.STRING(255) },
      email_verification_expires: { type: Sequelize.DATE },
      reset_password_token: { type: Sequelize.STRING(255) },
      reset_password_expires: { type: Sequelize.DATE },
      failed_login_attempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      locked_until: { type: Sequelize.DATE },
      last_login_at: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("users");
  },
};