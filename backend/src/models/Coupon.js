const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Coupon = sequelize.define(
    "Coupon",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      discountType: {
        type: DataTypes.STRING(30),
        field: "discount_type",
        allowNull: false,
        validate: { isIn: [["PERCENTAGE", "FIXED"]] },
      },
      discountValue: {
        type: DataTypes.DECIMAL(10, 2),
        field: "discount_value",
        allowNull: false,
      },
      minimumOrderAmount: {
        type: DataTypes.DECIMAL(10, 2),
        field: "minimum_order_amount",
        defaultValue: 0,
      },
      maximumDiscount: {
        type: DataTypes.DECIMAL(10, 2),
        field: "maximum_discount",
      },
      usageLimit: { type: DataTypes.INTEGER, field: "usage_limit" },
      perUserLimit: {
        type: DataTypes.INTEGER,
        field: "per_user_limit",
        defaultValue: 1,
      },
      usedCount: { type: DataTypes.INTEGER, field: "used_count", defaultValue: 0 },
      startDate: { type: DataTypes.DATE, field: "start_date" },
      expiryDate: { type: DataTypes.DATE, field: "expiry_date" },
      isActive: { type: DataTypes.BOOLEAN, field: "is_active", defaultValue: true },
    },
    { tableName: "coupons" }
  );

  return Coupon;
};