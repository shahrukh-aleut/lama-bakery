const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const dashboardService = require("../services/dashboard.service");

const overview = catchAsync(async (req, res) => {
  const data = await dashboardService.overview();
  ApiResponse.success("Dashboard overview fetched", data).send(res);
});

const summary = catchAsync(async (req, res) => {
  const days = [7, 30, 90, 365].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const data = await dashboardService.summary(days);
  ApiResponse.success("Dashboard summary fetched", data).send(res);
});

const sales = catchAsync(async (req, res) => {
  const group = req.query.group || "day";
  const rows = await dashboardService.salesByGroup(group);
  ApiResponse.success("Sales fetched successfully", rows).send(res);
});

const revenue = catchAsync(async (req, res) => {
  const days = Math.min(parseInt(req.query.days, 10) || 30, 365);
  const rows = await dashboardService.revenueTrend(days);
  ApiResponse.success("Revenue trend fetched", rows).send(res);
});

const topProducts = catchAsync(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const rows = await dashboardService.topProducts(limit);
  ApiResponse.success("Top products fetched", rows).send(res);
});

const topCategories = catchAsync(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const rows = await dashboardService.topCategories(limit);
  ApiResponse.success("Top categories fetched", rows).send(res);
});

const recentOrders = catchAsync(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const rows = await dashboardService.recentOrders(limit);
  ApiResponse.success("Recent orders fetched", rows).send(res);
});

module.exports = { summary, overview, sales, revenue, topProducts, topCategories, recentOrders };