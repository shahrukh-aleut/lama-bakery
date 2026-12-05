"use strict";

// Whether the customer asked for WhatsApp updates about this order.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("orders", "whatsapp_opt_in", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("orders", "whatsapp_opt_in");
  },
};
