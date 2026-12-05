const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const CartItem = sequelize.define(
    "CartItem",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      cartId: { type: DataTypes.UUID, field: "cart_id", allowNull: false },
      productId: { type: DataTypes.UUID, field: "product_id", allowNull: false },
      productVariantId: { type: DataTypes.UUID, field: "product_variant_id" },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: { min: 1 },
      },
    },
    { tableName: "cart_items" }
  );

  return CartItem;
};