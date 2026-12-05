"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const isPostgres = queryInterface.sequelize.getDialect() === "postgres";
    await queryInterface.createTable("orders", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      order_number: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      order_type: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "DELIVERY" },
      address_id: {
        type: Sequelize.UUID,
        references: { model: "addresses", key: "id" },
        onDelete: "SET NULL",
      },
      address_snapshot: { type: isPostgres ? Sequelize.JSONB : Sequelize.TEXT("long") },
      order_status: { type: Sequelize.STRING(50), allowNull: false, defaultValue: "PENDING" },
      payment_status: { type: Sequelize.STRING(50), allowNull: false, defaultValue: "PENDING" },
      payment_method: { type: Sequelize.STRING(50) },
      subtotal: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      discount_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      delivery_charge: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      coupon_id: {
        type: Sequelize.UUID,
      },
      coupon_code: { type: Sequelize.STRING(50) },
      delivery_date: { type: Sequelize.DATEONLY },
      delivery_slot: { type: Sequelize.STRING(50) },
      pickup_location: { type: Sequelize.STRING(255) },
      customer_note: { type: Sequelize.TEXT },
      admin_note: { type: Sequelize.TEXT },
      cancelled_at: { type: Sequelize.DATE },
      cancellation_reason: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("orders", ["user_id"]);
    await queryInterface.addIndex("orders", ["order_status"]);
    await queryInterface.addIndex("orders", ["created_at"]);

    await queryInterface.createTable("order_items", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "orders", key: "id" },
        onDelete: "CASCADE",
      },
      product_id: { type: Sequelize.UUID },
      product_variant_id: { type: Sequelize.UUID },
      product_name: { type: Sequelize.STRING(200), allowNull: false },
      product_sku: { type: Sequelize.STRING(100) },
      category: { type: Sequelize.STRING(30) },
      weight_grams: { type: Sequelize.INTEGER },
      quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      unit_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      subtotal: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("order_items", ["order_id"]);

    await queryInterface.createTable("order_status_history", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      order_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "orders", key: "id" },
        onDelete: "CASCADE",
      },
      previous_status: { type: Sequelize.STRING(50) },
      new_status: { type: Sequelize.STRING(50), allowNull: false },
      changed_by: { type: Sequelize.UUID },
      notes: { type: Sequelize.TEXT },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("order_status_history", ["order_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("order_status_history");
    await queryInterface.dropTable("order_items");
    await queryInterface.dropTable("orders");
  },
};