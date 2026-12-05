const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const OrderItem = sequelize.define(
    "OrderItem",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderId: { type: DataTypes.UUID, field: "order_id", allowNull: false },
      productId: { type: DataTypes.UUID, field: "product_id" },
      productVariantId: { type: DataTypes.UUID, field: "product_variant_id" },
      productName: { type: DataTypes.STRING(200), field: "product_name", allowNull: false },
      productSku: { type: DataTypes.STRING(100), field: "product_sku" },
      category: { type: DataTypes.STRING(30) },
      weightGrams: { type: DataTypes.INTEGER, field: "weight_grams" },
      quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
      unitPrice: { type: DataTypes.DECIMAL(10, 2), field: "unit_price", allowNull: false },
      subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    },
    { tableName: "order_items" }
  );

  return OrderItem;
};