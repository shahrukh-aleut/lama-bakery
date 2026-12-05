const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const CouponUsage = sequelize.define(
    "CouponUsage",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      couponId: { type: DataTypes.UUID, field: "coupon_id", allowNull: false },
      userId: { type: DataTypes.UUID, field: "user_id", allowNull: false },
      orderId: { type: DataTypes.UUID, field: "order_id", allowNull: false },
    },
    { tableName: "coupon_usages" }
  );

  return CouponUsage;
};