const { DataTypes } = require("sequelize");
const { jsonField } = require("../utils/jsonField");

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
];

module.exports = (sequelize) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderNumber: { type: DataTypes.STRING(50), field: "order_number", unique: true, allowNull: false },
      userId: { type: DataTypes.UUID, field: "user_id", allowNull: false },
      orderType: {
        type: DataTypes.STRING(20),
        field: "order_type",
        allowNull: false,
        defaultValue: "DELIVERY",
        validate: { isIn: [["DELIVERY", "PICKUP"]] },
      },
      addressId: { type: DataTypes.UUID, field: "address_id" },
      addressSnapshot: jsonField("addressSnapshot", { field: "address_snapshot" }),
      orderStatus: {
        type: DataTypes.STRING(50),
        field: "order_status",
        defaultValue: "PENDING",
        validate: { isIn: [ORDER_STATUSES] },
      },
      paymentStatus: {
        type: DataTypes.STRING(50),
        field: "payment_status",
        defaultValue: "PENDING",
        validate: { isIn: [PAYMENT_STATUSES] },
      },
      paymentMethod: {
        type: DataTypes.STRING(50),
        field: "payment_method",
        validate: { isIn: [["RAZORPAY", "COD"]] },
      },
      subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      discountAmount: { type: DataTypes.DECIMAL(10, 2), field: "discount_amount", defaultValue: 0 },
      deliveryCharge: { type: DataTypes.DECIMAL(10, 2), field: "delivery_charge", defaultValue: 0 },
      taxAmount: { type: DataTypes.DECIMAL(10, 2), field: "tax_amount", defaultValue: 0 },
      totalAmount: { type: DataTypes.DECIMAL(10, 2), field: "total_amount", allowNull: false, defaultValue: 0 },
      couponId: { type: DataTypes.UUID, field: "coupon_id" },
      couponCode: { type: DataTypes.STRING(50), field: "coupon_code" },
      deliveryDate: { type: DataTypes.DATEONLY, field: "delivery_date" },
      deliverySlot: { type: DataTypes.STRING(50), field: "delivery_slot" },
      pickupLocation: { type: DataTypes.STRING(255), field: "pickup_location" },
      customerNote: { type: DataTypes.TEXT, field: "customer_note" },
      adminNote: { type: DataTypes.TEXT, field: "admin_note" },
      whatsappOptIn: { type: DataTypes.BOOLEAN, field: "whatsapp_opt_in", allowNull: false, defaultValue: false },
      cancelledAt: { type: DataTypes.DATE, field: "cancelled_at" },
      cancellationReason: { type: DataTypes.TEXT, field: "cancellation_reason" },
    },
    { tableName: "orders" }
  );

  Order.ORDER_STATUSES = ORDER_STATUSES;
  Order.PAYMENT_STATUSES = PAYMENT_STATUSES;
  return Order;
};