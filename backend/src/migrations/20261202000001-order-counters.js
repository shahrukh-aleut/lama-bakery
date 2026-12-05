"use strict";

// Daily order-number counter. Only MySQL reads it; it is created everywhere so
// the schema is the same on every database.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("order_counters", {
      prefix: { type: Sequelize.STRING(30), primaryKey: true, allowNull: false },
      last_number: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("order_counters");
  },
};
