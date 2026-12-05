"use strict";

// Customers sign in with an email OTP (or Google). Only admins keep a password.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "login_otps",
        {
          email: { type: Sequelize.STRING(255), primaryKey: true, allowNull: false },
          code_hash: { type: Sequelize.STRING(64) },
          expires_at: { type: Sequelize.DATE, allowNull: false },
          attempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
          last_sent_at: { type: Sequelize.DATE, allowNull: false },
          send_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
          window_started_at: { type: Sequelize.DATE, allowNull: false },
          created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
          updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
        },
        { transaction }
      );

      // Permanently erase any customer passwords stored earlier.
      await queryInterface.sequelize.query(
        `UPDATE users
         SET password_hash = NULL, reset_password_token = NULL, reset_password_expires = NULL,
             failed_login_attempts = 0, locked_until = NULL
         WHERE role <> 'ADMIN'`,
        { transaction }
      );

      await queryInterface.removeColumn("users", "email_verification_token", { transaction });
      await queryInterface.removeColumn("users", "email_verification_expires", { transaction });

      // The database itself refuses to store a password for a non-admin.
      await queryInterface.sequelize.query(
        `ALTER TABLE users ADD CONSTRAINT users_password_admin_only
         CHECK (role = 'ADMIN' OR password_hash IS NULL)`,
        { transaction }
      );
    });
  },

  // Erased customer passwords cannot be restored.
  async down(queryInterface, Sequelize) {
    // MySQL 8 has no IF EXISTS here, and the constraint may already be gone.
    await queryInterface.sequelize
      .query("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_password_admin_only")
      .catch(async () => {
        await queryInterface.sequelize
          .query("ALTER TABLE users DROP CONSTRAINT users_password_admin_only")
          .catch(() => {});
      });
    await queryInterface.addColumn("users", "email_verification_token", { type: Sequelize.STRING(255) });
    await queryInterface.addColumn("users", "email_verification_expires", { type: Sequelize.DATE });
    await queryInterface.dropTable("login_otps");
  },
};
