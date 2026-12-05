const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const wishlistService = require("../services/wishlist.service");

const list = catchAsync(async (req, res) => {
  const items = await wishlistService.list(req.user.id);
  ApiResponse.success("Wishlist fetched successfully", items).send(res);
});

const add = catchAsync(async (req, res) => {
  const item = await wishlistService.add(req.user.id, req.params.productId);
  ApiResponse.success("Product added to wishlist", item, 201).send(res);
});

const remove = catchAsync(async (req, res) => {
  await wishlistService.remove(req.user.id, req.params.productId);
  ApiResponse.success("Product removed from wishlist").send(res);
});

const moveToCart = catchAsync(async (req, res) => {
  const cart = await wishlistService.moveToCart(req.user.id, req.params.productId);
  ApiResponse.success("Product moved to cart", cart).send(res);
});

module.exports = { list, add, remove, moveToCart };