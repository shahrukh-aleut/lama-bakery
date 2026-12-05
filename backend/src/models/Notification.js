const { DataTypes } = require("sequelize");
const { jsonField } = require("../utils/jsonField");

module.exports = (sequelize) => {
  const Notification = sequelize.define(
    "Notification",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: { type: DataTypes.UUID, field: "user_id" },
      title: { type: DataTypes.STRING(200), allowNull: false },
      message: { type: DataTypes.TEXT },
      type: { type: DataTypes.STRING(50), defaultValue: "GENERAL" },
      isRead: { type: DataTypes.BOOLEAN, field: "is_read", defaultValue: false },
      metadata: jsonField("metadata"),
    },
    { tableName: "notifications" }
  );

  return Notification;
};