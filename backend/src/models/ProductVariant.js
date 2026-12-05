const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ProductVariant = sequelize.define(
    "ProductVariant",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      productId: { type: DataTypes.UUID, field: "product_id", allowNull: false },
      weightGrams: { type: DataTypes.INTEGER, field: "weight_grams", allowNull: false },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
      sku: { type: DataTypes.STRING(100), unique: true },
      isActive: { type: DataTypes.BOOLEAN, field: "is_active", defaultValue: true },
    },
    { tableName: "product_variants" }
  );

  return ProductVariant;
};