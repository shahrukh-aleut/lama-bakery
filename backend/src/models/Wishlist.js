const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Wishlist = sequelize.define(
    "Wishlist",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: { type: DataTypes.UUID, field: "user_id", allowNull: false },
      productId: { type: DataTypes.UUID, field: "product_id", allowNull: false },
    },
    { tableName: "wishlists" }
  );

  return Wishlist;
};