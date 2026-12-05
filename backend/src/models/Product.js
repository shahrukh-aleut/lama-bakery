const { DataTypes } = require("sequelize");

const CATEGORIES = ["CAKES", "ACCESSORIES"];

module.exports = (sequelize) => {
  const Product = sequelize.define(
    "Product",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(200), allowNull: false },
      slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT },
      category: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: { isIn: [CATEGORIES] },
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        validate: { min: 0 },
      },
      isFeatured: { type: DataTypes.BOOLEAN, field: "is_featured", defaultValue: false },
      isActive: { type: DataTypes.BOOLEAN, field: "is_active", defaultValue: true },
    },
    { tableName: "products" }
  );

  Product.CATEGORIES = CATEGORIES;
  return Product;
};