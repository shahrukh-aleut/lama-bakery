"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("payments", {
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
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      payment_gateway: { type: Sequelize.STRING(50), allowNull: false, defaultValue: "RAZORPAY" },
      gateway_order_id: { type: Sequelize.STRING(255) },
      gateway_payment_id: { type: Sequelize.STRING(255) },
      gateway_signature: { type: Sequelize.STRING(255) },
      amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: "INR" },
      payment_status: { type: Sequelize.STRING(50), allowNull: false, defaultValue: "PENDING" },
      payment_method: { type: Sequelize.STRING(50) },
      failure_reason: { type: Sequelize.TEXT },
      paid_at: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("payments", ["order_id"]);
    await queryInterface.addIndex("payments", ["gateway_order_id"]);
    await queryInterface.addIndex("payments", ["gateway_payment_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("payments");
  },
};