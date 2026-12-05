const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const addressService = require("../services/address.service");

const list = catchAsync(async (req, res) => {
  const addresses = await addressService.list(req.user.id);
  ApiResponse.success("Addresses fetched successfully", addresses).send(res);
});

const create = catchAsync(async (req, res) => {
  const address = await addressService.create(req.user.id, req.body);
  ApiResponse.success("Address added successfully", address, 201).send(res);
});

const update = catchAsync(async (req, res) => {
  const address = await addressService.update(req.user.id, req.params.id, req.body);
  ApiResponse.success("Address updated successfully", address).send(res);
});

const remove = catchAsync(async (req, res) => {
  await addressService.remove(req.user.id, req.params.id);
  ApiResponse.success("Address deleted successfully").send(res);
});

const setDefault = catchAsync(async (req, res) => {
  const address = await addressService.setDefault(req.user.id, req.params.id);
  ApiResponse.success("Default address updated", address).send(res);
});

module.exports = { list, create, update, remove, setDefault };