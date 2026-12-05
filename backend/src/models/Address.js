const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Address = sequelize.define(
    "Address",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: { type: DataTypes.UUID, field: "user_id", allowNull: false },
      fullName: { type: DataTypes.STRING(150), field: "full_name", allowNull: false },
      phone: { type: DataTypes.STRING(20), allowNull: false },
      addressLine: { type: DataTypes.TEXT, field: "address_line", allowNull: false },
      landmark: { type: DataTypes.STRING(150) },
      city: { type: DataTypes.STRING(100), allowNull: false },
      state: { type: DataTypes.STRING(100), allowNull: false },
      pincode: { type: DataTypes.STRING(10), allowNull: false },
      addressType: {
        type: DataTypes.STRING(30),
        field: "address_type",
        defaultValue: "HOME",
        validate: { isIn: [["HOME", "OFFICE", "OTHER"]] },
      },
      isDefault: { type: DataTypes.BOOLEAN, field: "is_default", defaultValue: false },
    },
    { tableName: "addresses" }
  );

  return Address;
};