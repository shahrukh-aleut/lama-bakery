const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const couponService = require("../services/coupon.service");
const cartService = require("../services/cart.service");
const { round2 } = require("../utils/format");

const validate = catchAsync(async (req, res) => {
  const { code } = req.body;
  const cart = await cartService.getCart(req.user.id);
  const subtotal = cart.subtotal;
  const result = await couponService.validateCoupon({
    code,
    subtotal,
    userId: req.user.id,
  });
  ApiResponse.success("Coupon is valid", {
    code: result.coupon.code,
    discountAmount: result.discountAmount,
    subtotal,
    totalAfterDiscount: round2(subtotal - result.discountAmount),
  }).send(res);
});

const available = catchAsync(async (req, res) => {
  const coupons = await couponService.listAvailable(req.user.id);
  ApiResponse.success("Offers fetched successfully", coupons).send(res);
});

const list = catchAsync(async (req, res) => {
  const result = await couponService.list({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    isActive: req.query.isActive,
  });
  ApiResponse.success("Coupons fetched successfully", result.rows, 200, result.pagination).send(res);
});

const create = catchAsync(async (req, res) => {
  const coupon = await couponService.create(req.body);
  ApiResponse.success("Coupon created successfully", coupon, 201).send(res);
});

const update = catchAsync(async (req, res) => {
  const coupon = await couponService.update(req.params.id, req.body);
  ApiResponse.success("Coupon updated successfully", coupon).send(res);
});

const remove = catchAsync(async (req, res) => {
  await couponService.remove(req.params.id);
  ApiResponse.success("Coupon deleted successfully").send(res);
});

module.exports = { validate, available, list, create, update, remove };