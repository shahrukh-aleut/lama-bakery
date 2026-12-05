"use strict";

// Photo bytes live in their own table so product queries stay small.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "product_image_files",
        {
          product_image_id: {
            type: Sequelize.UUID,
            primaryKey: true,
            allowNull: false,
            references: { model: "product_images", key: "id" },
            onDelete: "CASCADE",
          },
          content_type: { type: Sequelize.STRING(50), allowNull: false },
          data: { type: Sequelize.BLOB("long"), allowNull: false },
          byte_size: { type: Sequelize.INTEGER, allowNull: false },
          source_path: { type: Sequelize.STRING(300) },
          created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
          updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
        },
        { transaction }
      );
      await queryInterface.addIndex("product_image_files", ["source_path"], { transaction });
    });
  },

  // Dropping the table deletes every photo stored in the database.
  async down(queryInterface) {
    await queryInterface.dropTable("product_image_files");
  },
};
