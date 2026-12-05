const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const paymentService = require("../services/payment.service");

const createRazorpayOrder = catchAsync(async (req, res) => {
  const result = await paymentService.createRazorpayOrder(req.user.id, req.body);
  ApiResponse.success("Razorpay order created", result, 201).send(res);
});

const verify = catchAsync(async (req, res) => {
  const result = await paymentService.verifyPayment(req.user.id, req.body);
  ApiResponse.success(
    result.alreadyProcessed ? "Payment already processed" : "Payment verified successfully",
    { alreadyProcessed: result.alreadyProcessed, paymentStatus: result.payment.paymentStatus }
  ).send(res);
});

const webhook = catchAsync(async (req, res) => {
  const rawBody = req.rawBody || req.body;
  const signature = req.headers["x-razorpay-signature"];
  const result = await paymentService.handleWebhook(rawBody, signature);
  res.status(200).json(result);
});

const getCustomerPayment = catchAsync(async (req, res) => {
  const result = await paymentService.getCustomerPayment(req.user.id, req.params.orderId);
  ApiResponse.success("Payment details fetched", result).send(res);
});

const adminList = catchAsync(async (req, res) => {
  const result = await paymentService.adminListPayments({
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
  });
  ApiResponse.success("Payments fetched successfully", result.rows, 200, result.pagination).send(res);
});

const refund = catchAsync(async (req, res) => {
  const payment = await paymentService.refund(req.params.id, { id: req.user.id, ip: req.ip });
  ApiResponse.success("Refund processed", payment).send(res);
});

module.exports = {
  createRazorpayOrder,
  verify,
  webhook,
  getCustomerPayment,
  adminList,
  refund,
};