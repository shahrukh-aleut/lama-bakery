const { Op, literal } = require("sequelize");
const { likeOp, quote } = require("../utils/dialect");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const { uniqueSlug } = require("../utils/slugify");
const { buildPagination } = require("../utils/pagination");
const photoService = require("./photo.service");

const productInclude = [
  { model: db.ProductImage, as: "images", separate: true, order: [["displayOrder", "ASC"]] },
  { model: db.ProductVariant, as: "variants", separate: true },
];

const priceSql = () =>
  `COALESCE((SELECT MIN(pv.price) FROM product_variants pv WHERE pv.product_id = ${quote("Product")}.id), ${quote("Product")}.${quote("price")})`;
const priceExpr = () => literal(priceSql());

const listPublic = async (query) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    isFeatured,
    sort,
    page = 1,
    limit = 12,
  } = query;

  const where = { isActive: true };
  if (category) where.category = category;
  if (typeof isFeatured === "boolean") where.isFeatured = isFeatured;
  if (search) where.name = { [likeOp]: `%${search}%` };

  if (minPrice !== undefined || maxPrice !== undefined) {
    where[Op.and] = [];
    if (minPrice !== undefined) {
      where[Op.and].push(
        literal(`${priceSql()} >= ${Number(
          minPrice
        )}`)
      );
    }
    if (maxPrice !== undefined) {
      where[Op.and].push(
        literal(`${priceSql()} <= ${Number(
          maxPrice
        )}`)
      );
    }
  }

  const order =
    sort === "price_asc"
      ? [["min_price", "ASC"]]
      : sort === "price_desc"
      ? [["min_price", "DESC"]]
      : sort === "name_asc"
      ? [["name", "ASC"]]
      : [["createdAt", "DESC"]];

  const offset = (page - 1) * limit;
  const { rows, count } = await db.Product.findAndCountAll({
    where,
    attributes: {
      include: [[priceExpr(), "min_price"]],
    },
    include: productInclude,
    order,
    offset,
    limit,
    distinct: true,
  });

  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const getBySlug = async (slug) => {
  const product = await db.Product.findOne({
    where: { slug, isActive: true },
    include: [
      { model: db.ProductImage, as: "images", order: [["displayOrder", "ASC"]] },
      { model: db.ProductVariant, as: "variants", where: { isActive: true }, required: false },
    ],
  });
  if (!product) throw ApiError.notFound("Product not found");
  return product;
};

const getByIdRaw = async (id, options = {}) => {
  const product = await db.Product.findByPk(id, {
    include: productInclude,
    ...options,
  });
  return product;
};

const adminList = async ({ page = 1, limit = 20, search, category, isActive } = {}) => {
  const where = {};
  if (search) where.name = { [likeOp]: `%${search}%` };
  if (category) where.category = category;
  if (typeof isActive === "boolean") where.isActive = isActive;
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Product.findAndCountAll({
    where,
    include: productInclude,
    order: [["createdAt", "DESC"]],
    offset,
    limit,
    distinct: true,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const create = async (data, adminId) => {
  const slug = await uniqueSlug(data.name, db.Product);

  if (data.category === "CAKES" && (!data.variants || data.variants.length === 0)) {
    throw ApiError.badRequest("Cake products require at least one weight variant");
  }
  if (data.category === "ACCESSORIES" && data.price === undefined) {
    throw ApiError.badRequest("Accessory products require a price");
  }

  const product = await db.sequelize.transaction(async (t) => {
    const created = await db.Product.create(
      {
        name: data.name,
        slug,
        description: data.description || null,
        category: data.category,
        price: data.category === "ACCESSORIES" ? data.price : null,
        isFeatured: data.isFeatured || false,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
      { transaction: t }
    );

    if (data.category === "CAKES" && data.variants) {
      await db.ProductVariant.bulkCreate(
        data.variants.map((v) => ({
          productId: created.id,
          weightGrams: v.weightGrams,
          price: v.price,
          sku: v.sku || null,
          isActive: v.isActive !== undefined ? v.isActive : true,
        })),
        { transaction: t }
      );
    }

    if (data.images && data.images.length) {
      await db.ProductImage.bulkCreate(
        data.images.map((img, idx) => ({
          productId: created.id,
          imageUrl: img.imageUrl,
          isPrimary: img.isPrimary || idx === 0,
          displayOrder: img.displayOrder !== undefined ? img.displayOrder : idx,
        })),
        { transaction: t }
      );
    }

    return created;
  });

  await adminActivityLog(adminId, "CREATE_PRODUCT", "Product", product.id, {
    name: product.name,
    category: product.category,
  }).catch(() => undefined);

  return getByIdRaw(product.id);
};

const update = async (id, data, adminId) => {
  const product = await db.Product.findByPk(id);
  if (!product) throw ApiError.notFound("Product not found");

  const payload = {};
  if (data.name !== undefined) {
    payload.name = data.name;
    payload.slug = await uniqueSlug(data.name, db.Product, id);
  }
  if (data.description !== undefined) payload.description = data.description;
  if (data.category !== undefined) payload.category = data.category;
  if (data.isFeatured !== undefined) payload.isFeatured = data.isFeatured;
  if (data.isActive !== undefined) payload.isActive = data.isActive;
  const category = data.category || product.category;
  if (category === "ACCESSORIES" && data.price !== undefined) payload.price = data.price;
  if (category === "CAKES") payload.price = null;

  await db.sequelize.transaction(async (t) => {
    await product.update(payload, { transaction: t });
    if (data.images !== undefined) {
      await db.ProductImage.destroy({ where: { productId: id }, transaction: t });
      if (data.images.length) {
        await db.ProductImage.bulkCreate(
          data.images.map((img, idx) => ({
            productId: id,
            imageUrl: img.imageUrl,
            isPrimary: img.isPrimary || idx === 0,
            displayOrder: img.displayOrder !== undefined ? img.displayOrder : idx,
          })),
          { transaction: t }
        );
      }
    }
  });

  await adminActivityLog(adminId, "UPDATE_PRODUCT", "Product", id).catch(() => undefined);
  return getByIdRaw(id);
};

const archive = async (id, adminId) => {
  const product = await db.Product.findByPk(id);
  if (!product) throw ApiError.notFound("Product not found");
  await product.update({ isActive: false });
  await adminActivityLog(adminId, "ARCHIVE_PRODUCT", "Product", id).catch(() => undefined);
  return product;
};

const updateStatus = async (id, isActive, adminId) => {
  const product = await db.Product.findByPk(id);
  if (!product) throw ApiError.notFound("Product not found");
  await product.update({ isActive });
  await adminActivityLog(adminId, "UPDATE_PRODUCT_STATUS", "Product", id, { isActive }).catch(
    () => undefined
  );
  return product;
};

// `files` are uploaded photos ({ data, contentType }); they are saved in the database.
const addImages = async (id, files, adminId) => {
  const product = await db.Product.findByPk(id);
  if (!product) throw ApiError.notFound("Product not found");

  const rows = await db.sequelize.transaction(async (t) => {
    const existing = await db.ProductImage.count({ where: { productId: id }, transaction: t });
    const last = await db.ProductImage.max("displayOrder", { where: { productId: id }, transaction: t });
    const start = existing ? Number(last) + 1 : 0;
    const created = [];
    for (const [idx, file] of files.entries()) {
      // eslint-disable-next-line no-await-in-loop
      created.push(
        await photoService.createPhoto(
          id,
          file,
          { isPrimary: existing === 0 && idx === 0, displayOrder: start + idx },
          t
        )
      );
    }
    return created;
  });
  await adminActivityLog(adminId, "UPLOAD_PRODUCT_IMAGES", "ProductImage", id).catch(
    () => undefined
  );
  return rows;
};

const removeImage = async (id, imageId, adminId) => {
  const image = await db.ProductImage.findOne({ where: { id: imageId, productId: id } });
  if (!image) throw ApiError.notFound("Image not found");
  await image.destroy();
  await adminActivityLog(adminId, "REMOVE_PRODUCT_IMAGE", "ProductImage", imageId).catch(
    () => undefined
  );
};

// Moves one photo to the front; it is the one shoppers see first.
const setPrimaryImage = async (id, imageId, adminId) => {
  await db.sequelize.transaction(async (t) => {
    const images = await db.ProductImage.findAll({
      where: { productId: id },
      order: [["displayOrder", "ASC"]],
      transaction: t,
    });
    const chosen = images.find((i) => i.id === imageId);
    if (!chosen) throw ApiError.notFound("Image not found");
    const ordered = [chosen, ...images.filter((i) => i.id !== imageId)];
    for (const [index, image] of ordered.entries()) {
      // eslint-disable-next-line no-await-in-loop
      await image.update({ displayOrder: index, isPrimary: index === 0 }, { transaction: t });
    }
  });
  await adminActivityLog(adminId, "SET_PRIMARY_PRODUCT_IMAGE", "ProductImage", imageId).catch(
    () => undefined
  );
};

const addVariant = async (productId, data, adminId) => {
  const product = await db.Product.findByPk(productId);
  if (!product) throw ApiError.notFound("Product not found");
  if (product.category !== "CAKES") {
    throw ApiError.badRequest("Weight variants are only allowed for cakes");
  }
  const dup = await db.ProductVariant.findOne({
    where: { productId, weightGrams: data.weightGrams },
  });
  if (dup) throw ApiError.conflict("A variant with this weight already exists");
  const variant = await db.ProductVariant.create({
    productId,
    weightGrams: data.weightGrams,
    price: data.price,
    sku: data.sku || null,
    isActive: data.isActive !== undefined ? data.isActive : true,
  });
  await adminActivityLog(adminId, "ADD_PRODUCT_VARIANT", "ProductVariant", variant.id).catch(
    () => undefined
  );
  return variant;
};

const updateVariant = async (variantId, data, adminId) => {
  const variant = await db.ProductVariant.findByPk(variantId);
  if (!variant) throw ApiError.notFound("Variant not found");
  if (data.weightGrams !== undefined) {
    const dup = await db.ProductVariant.findOne({
      where: { productId: variant.productId, weightGrams: data.weightGrams },
    });
    if (dup && dup.id !== variantId) {
      throw ApiError.conflict("A variant with this weight already exists");
    }
  }
  await variant.update(data);
  await adminActivityLog(adminId, "UPDATE_PRODUCT_VARIANT", "ProductVariant", variantId).catch(
    () => undefined
  );
  return variant;
};

const removeVariant = async (variantId, adminId) => {
  const variant = await db.ProductVariant.findByPk(variantId);
  if (!variant) throw ApiError.notFound("Variant not found");
  await variant.destroy();
  await adminActivityLog(adminId, "DELETE_PRODUCT_VARIANT", "ProductVariant", variantId).catch(
    () => undefined
  );
};

const getCategoryOptions = () => db.Product.CATEGORIES;

// lazy require to avoid circular dependency issues
let _adminActivity;
function adminActivityLog(...args) {
  if (!_adminActivity) _adminActivity = require("./adminActivity.service");
  return _adminActivity.log({ adminId: args[0], action: args[1], entityType: args[2], entityId: args[3], metadata: args[4] });
}

module.exports = {
  listPublic,
  getBySlug,
  getByIdRaw,
  adminList,
  create,
  update,
  archive,
  updateStatus,
  addImages,
  removeImage,
  setPrimaryImage,
  addVariant,
  updateVariant,
  removeVariant,
  getCategoryOptions,
};