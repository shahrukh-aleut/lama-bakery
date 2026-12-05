const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const ProductImage = sequelize.define(
    "ProductImage",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      productId: { type: DataTypes.UUID, field: "product_id", allowNull: false },
      imageUrl: { type: DataTypes.TEXT, field: "image_url", allowNull: false },
      publicId: { type: DataTypes.STRING(255), field: "public_id" },
      altText: { type: DataTypes.STRING(255), field: "alt_text" },
      isPrimary: { type: DataTypes.BOOLEAN, field: "is_primary", defaultValue: false },
      displayOrder: { type: DataTypes.INTEGER, field: "display_order", defaultValue: 0 },
    },
    { tableName: "product_images" }
  );

  return ProductImage;
};