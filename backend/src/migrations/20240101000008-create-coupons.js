"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("coupons", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      code: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      discount_type: { type: Sequelize.STRING(30), allowNull: false },
      discount_value: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      minimum_order_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      maximum_discount: { type: Sequelize.DECIMAL(10, 2) },
      usage_limit: { type: Sequelize.INTEGER },
      per_user_limit: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      used_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      start_date: { type: Sequelize.DATE },
      expiry_date: { type: Sequelize.DATE },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });

    await queryInterface.createTable("coupon_usages", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      coupon_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "coupons", key: "id" },
        onDelete: "CASCADE",
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "orders", key: "id" },
        onDelete: "CASCADE",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("coupon_usages", ["coupon_id"]);
    await queryInterface.addIndex("coupon_usages", ["user_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("coupon_usages");
    await queryInterface.dropTable("coupons");
  },
};