const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const cartService = require("../services/cart.service");

const getCart = catchAsync(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  ApiResponse.success("Cart fetched successfully", cart).send(res);
});

const addItem = catchAsync(async (req, res) => {
  const cart = await cartService.addToCart(req.user.id, req.body);
  ApiResponse.success("Item added to cart", cart, 201).send(res);
});

const updateItem = catchAsync(async (req, res) => {
  const cart = await cartService.updateItem(req.user.id, req.params.id, req.body.quantity);
  ApiResponse.success("Cart updated successfully", cart).send(res);
});

const removeItem = catchAsync(async (req, res) => {
  const cart = await cartService.removeItem(req.user.id, req.params.id);
  ApiResponse.success("Item removed from cart", cart).send(res);
});

const clear = catchAsync(async (req, res) => {
  const cart = await cartService.clear(req.user.id);
  ApiResponse.success("Cart cleared", cart).send(res);
});

module.exports = { getCart, addItem, updateItem, removeItem, clear };