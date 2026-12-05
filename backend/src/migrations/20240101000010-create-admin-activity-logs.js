"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const isPostgres = queryInterface.sequelize.getDialect() === "postgres";
    await queryInterface.createTable("admin_activity_logs", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      admin_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      action: { type: Sequelize.STRING(150), allowNull: false },
      entity_type: { type: Sequelize.STRING(100) },
      entity_id: { type: Sequelize.UUID },
      metadata: { type: isPostgres ? Sequelize.JSONB : Sequelize.TEXT("long") },
      ip_address: { type: Sequelize.STRING(50) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("admin_activity_logs", ["admin_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("admin_activity_logs");
  },
};