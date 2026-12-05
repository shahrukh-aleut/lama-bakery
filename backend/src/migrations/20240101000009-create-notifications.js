"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const isPostgres = queryInterface.sequelize.getDialect() === "postgres";
    await queryInterface.createTable("notifications", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      message: { type: Sequelize.TEXT },
      type: { type: Sequelize.STRING(50), allowNull: false, defaultValue: "GENERAL" },
      is_read: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      metadata: { type: isPostgres ? Sequelize.JSONB : Sequelize.TEXT("long") },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
    await queryInterface.addIndex("notifications", ["user_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("notifications");
  },
};