const { DataTypes } = require("sequelize");

// A JSON value stored in a text column, so it behaves the same on PostgreSQL,
// MySQL and MariaDB (MariaDB has no real JSON type). Existing PostgreSQL jsonb
// columns keep working: the driver returns an object, which is passed through.
const jsonField = (name, extra = {}) => ({
  type: DataTypes.TEXT("long"),
  get() {
    const value = this.getDataValue(name);
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  },
  set(value) {
    this.setDataValue(name, value === undefined || value === null ? null : JSON.stringify(value));
  },
  ...extra,
});

module.exports = { jsonField };
