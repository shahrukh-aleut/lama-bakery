const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const OrderStatusHistory = sequelize.define(
    "OrderStatusHistory",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderId: { type: DataTypes.UUID, field: "order_id", allowNull: false },
      previousStatus: { type: DataTypes.STRING(50), field: "previous_status" },
      newStatus: { type: DataTypes.STRING(50), field: "new_status", allowNull: false },
      changedBy: { type: DataTypes.UUID, field: "changed_by" },
      notes: { type: DataTypes.TEXT },
    },
    { tableName: "order_status_history" }
  );

  return OrderStatusHistory;
};