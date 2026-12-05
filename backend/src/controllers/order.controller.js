const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const orderService = require("../services/order.service");

const create = catchAsync(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  ApiResponse.success("Order placed successfully", order, 201).send(res);
});

const quote = catchAsync(async (req, res) => {
  const result = await orderService.quoteOrder(req.user.id, req.body);
  ApiResponse.success("Order total calculated", result).send(res);
});

const listMine = catchAsync(async (req, res) => {
  const result = await orderService.listUserOrders(req.user.id, {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
  });
  ApiResponse.success("Orders fetched successfully", result.rows, 200, result.pagination).send(res);
});

const getMine = catchAsync(async (req, res) => {
  const order = await orderService.getUserOrder(req.user.id, req.params.id);
  ApiResponse.success("Order fetched successfully", order).send(res);
});

const cancelMine = catchAsync(async (req, res) => {
  const order = await orderService.cancelOrder(req.user.id, req.params.id, req.body);
  ApiResponse.success("Order cancelled successfully", order).send(res);
});

const adminList = catchAsync(async (req, res) => {
  const result = await orderService.adminListOrders(req.query);
  ApiResponse.success("Orders fetched successfully", result.rows, 200, result.pagination).send(res);
});

const adminGet = catchAsync(async (req, res) => {
  const order = await orderService.adminGetOrder(req.params.id);
  ApiResponse.success("Order fetched successfully", order).send(res);
});

const adminUpdateStatus = catchAsync(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body, {
    id: req.user.id,
    ip: req.ip,
  });
  ApiResponse.success("Order status updated", order).send(res);
});

module.exports = {
  create,
  quote,
  listMine,
  getMine,
  cancelMine,
  adminList,
  adminGet,
  adminUpdateStatus,
};