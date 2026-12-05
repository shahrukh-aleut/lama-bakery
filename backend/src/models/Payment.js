const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Payment = sequelize.define(
    "Payment",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderId: { type: DataTypes.UUID, field: "order_id", allowNull: false },
      userId: { type: DataTypes.UUID, field: "user_id", allowNull: false },
      paymentGateway: {
        type: DataTypes.STRING(50),
        field: "payment_gateway",
        defaultValue: "RAZORPAY",
      },
      gatewayOrderId: { type: DataTypes.STRING(255), field: "gateway_order_id" },
      gatewayPaymentId: { type: DataTypes.STRING(255), field: "gateway_payment_id" },
      gatewaySignature: { type: DataTypes.STRING(255), field: "gateway_signature" },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.STRING(10), defaultValue: "INR" },
      paymentStatus: {
        type: DataTypes.STRING(50),
        field: "payment_status",
        defaultValue: "PENDING",
      },
      paymentMethod: { type: DataTypes.STRING(50), field: "payment_method" },
      failureReason: { type: DataTypes.TEXT, field: "failure_reason" },
      paidAt: { type: DataTypes.DATE, field: "paid_at" },
    },
    { tableName: "payments" }
  );

  return Payment;
};