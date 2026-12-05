const { DataTypes } = require("sequelize");
const { jsonField } = require("../utils/jsonField");

module.exports = (sequelize) => {
  const AdminActivityLog = sequelize.define(
    "AdminActivityLog",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      adminId: { type: DataTypes.UUID, field: "admin_id", allowNull: false },
      action: { type: DataTypes.STRING(150), allowNull: false },
      entityType: { type: DataTypes.STRING(100), field: "entity_type" },
      entityId: { type: DataTypes.UUID, field: "entity_id" },
      metadata: jsonField("metadata"),
      ipAddress: { type: DataTypes.STRING(50), field: "ip_address" },
    },
    { tableName: "admin_activity_logs" }
  );

  return AdminActivityLog;
};