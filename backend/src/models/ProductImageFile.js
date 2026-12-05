const { DataTypes } = require("sequelize");

// The bytes of one product photo. Loaded only when the photo itself is requested.
module.exports = (sequelize) =>
  sequelize.define(
    "ProductImageFile",
    {
      productImageId: { type: DataTypes.UUID, field: "product_image_id", primaryKey: true },
      contentType: { type: DataTypes.STRING(50), field: "content_type", allowNull: false },
      data: { type: DataTypes.BLOB("long"), allowNull: false },
      byteSize: { type: DataTypes.INTEGER, field: "byte_size", allowNull: false },
      // Set for catalog photos, so the import can recognise them again.
      sourcePath: { type: DataTypes.STRING(300), field: "source_path" },
    },
    { tableName: "product_image_files" }
  );
