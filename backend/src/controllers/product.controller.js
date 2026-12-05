const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const productService = require("../services/product.service");

const list = catchAsync(async (req, res) => {
  const result = await productService.listPublic(req.query);
  ApiResponse.success("Products fetched successfully", result.rows, 200, result.pagination).send(res);
});

const getBySlug = catchAsync(async (req, res) => {
  const product = await productService.getBySlug(req.params.slug);
  ApiResponse.success("Product fetched successfully", product).send(res);
});

const categories = catchAsync(async (req, res) => {
  ApiResponse.success("Categories fetched successfully", productService.getCategoryOptions()).send(
    res
  );
});

const adminList = catchAsync(async (req, res) => {
  const result = await productService.adminList({
    page: Math.max(1, Number(req.query.page) || 1),
    limit: Math.min(100, Math.max(1, Number(req.query.limit) || 20)),
    search: req.query.search,
    category: req.query.category,
    isActive:
      req.query.isActive === "true" ? true : req.query.isActive === "false" ? false : undefined,
  });
  ApiResponse.success("Products fetched successfully", result.rows, 200, result.pagination).send(res);
});

const create = catchAsync(async (req, res) => {
  const product = await productService.create(req.body, req.user.id);
  ApiResponse.success("Product created successfully", product, 201).send(res);
});

const update = catchAsync(async (req, res) => {
  const product = await productService.update(req.params.id, req.body, req.user.id);
  ApiResponse.success("Product updated successfully", product).send(res);
});

const archive = catchAsync(async (req, res) => {
  await productService.archive(req.params.id, req.user.id);
  ApiResponse.success("Product archived successfully").send(res);
});

const updateStatus = catchAsync(async (req, res) => {
  const product = await productService.updateStatus(req.params.id, req.body.isActive, req.user.id);
  ApiResponse.success("Product status updated", product).send(res);
});

const uploadImages = catchAsync(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    ApiResponse.success("No images uploaded", []).send(res);
    return;
  }
  const files = req.files.map((file) => ({ data: file.buffer, contentType: file.mimetype }));
  const images = await productService.addImages(req.params.id, files, req.user.id);
  ApiResponse.success("Images uploaded successfully", images, 201).send(res);
});

const removeImage = catchAsync(async (req, res) => {
  await productService.removeImage(req.params.id, req.params.imageId, req.user.id);
  ApiResponse.success("Image removed successfully").send(res);
});

const setPrimaryImage = catchAsync(async (req, res) => {
  await productService.setPrimaryImage(req.params.id, req.params.imageId, req.user.id);
  ApiResponse.success("Main photo updated").send(res);
});

const addVariant = catchAsync(async (req, res) => {
  const variant = await productService.addVariant(req.params.id, req.body, req.user.id);
  ApiResponse.success("Weight variant added successfully", variant, 201).send(res);
});

const updateVariant = catchAsync(async (req, res) => {
  const variant = await productService.updateVariant(req.params.variantId, req.body, req.user.id);
  ApiResponse.success("Weight variant updated successfully", variant).send(res);
});

const removeVariant = catchAsync(async (req, res) => {
  await productService.removeVariant(req.params.variantId, req.user.id);
  ApiResponse.success("Weight variant removed successfully").send(res);
});

module.exports = {
  list,
  getBySlug,
  categories,
  adminList,
  create,
  update,
  archive,
  updateStatus,
  uploadImages,
  removeImage,
  setPrimaryImage,
  addVariant,
  updateVariant,
  removeVariant,
};