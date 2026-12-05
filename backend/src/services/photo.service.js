const crypto = require("crypto");
const db = require("../models");

// Product photos live in the database: the bytes in product_image_files, served
// from /images/db/<id>.
const DB_PREFIX = "/images/db/";

const saveFile = (productImageId, { data, contentType, sourcePath = null }, transaction) =>
  db.ProductImageFile.create(
    { productImageId, data, contentType, byteSize: data.length, sourcePath },
    { transaction }
  );

// Creates a product photo whose bytes are stored in the database.
const createPhoto = async (productId, file, fields, transaction) => {
  const id = crypto.randomUUID();
  const image = await db.ProductImage.create(
    { ...fields, id, productId, imageUrl: `${DB_PREFIX}${id}` },
    { transaction }
  );
  await saveFile(id, file, transaction);
  return image;
};

const findPhoto = (productImageId) => db.ProductImageFile.findByPk(productImageId);

module.exports = { DB_PREFIX, createPhoto, findPhoto };
