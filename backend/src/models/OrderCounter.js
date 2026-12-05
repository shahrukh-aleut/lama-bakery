const { DataTypes } = require("sequelize");

// One row per day ("LB-20261201-"), used on MySQL to hand out order numbers
// without two orders ever receiving the same one. PostgreSQL uses an advisory lock.
module.exports = (sequelize) =>
  sequelize.define(
    "OrderCounter",
    {
      prefix: { type: DataTypes.STRING(30), primaryKey: true },
      lastNumber: { type: DataTypes.INTEGER, field: "last_number", allowNull: false, defaultValue: 0 },
    },
    { tableName: "order_counters", timestamps: false }
  );
