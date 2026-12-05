const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const customerService = require("../services/customer.service");

// Keeps page and limit as sensible numbers.
const pageOf = (query) => ({
  page: Math.max(1, Math.floor(Number(query.page)) || 1),
  limit: Math.min(100, Math.max(1, Math.floor(Number(query.limit)) || 20)),
});

const getProfile = catchAsync(async (req, res) => {
  const profile = await customerService.getProfile(req.user.id);
  ApiResponse.success("Profile fetched successfully", profile).send(res);
});

const updateProfile = catchAsync(async (req, res) => {
  const user = await customerService.updateProfile(req.user.id, req.body);
  ApiResponse.success("Profile updated successfully", { user }).send(res);
});

const adminList = catchAsync(async (req, res) => {
  const result = await customerService.adminList({
    ...pageOf(req.query),
    search: req.query.search,
  });
  ApiResponse.success("Customers fetched successfully", result.rows, 200, result.pagination).send(res);
});

const adminGet = catchAsync(async (req, res) => {
  const customer = await customerService.adminGet(req.params.id);
  ApiResponse.success("Customer fetched successfully", customer).send(res);
});

const adminUpdateStatus = catchAsync(async (req, res) => {
  const user = await customerService.adminUpdateStatus(req.params.id, req.body.status);
  ApiResponse.success("Customer status updated", { user }).send(res);
});

const adminOrders = catchAsync(async (req, res) => {
  const result = await customerService.adminCustomerOrders(req.params.id, pageOf(req.query));
  ApiResponse.success("Customer orders fetched", result.rows, 200, result.pagination).send(res);
});

module.exports = {
  getProfile,
  updateProfile,
  adminList,
  adminGet,
  adminUpdateStatus,
  adminOrders,
};