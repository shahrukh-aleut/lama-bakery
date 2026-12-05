const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const ApiError = require("../utils/ApiError");
const notificationService = require("../services/notification.service");

const list = catchAsync(async (req, res) => {
  const result = await notificationService.listForUser(req.user.id, {
    page: req.query.page,
    limit: req.query.limit,
  });
  ApiResponse.success("Notifications fetched", result.rows, 200, {
    page: parseInt(req.query.page, 10) || 1,
    limit: parseInt(req.query.limit, 10) || 20,
    total: result.count,
    totalPages: Math.ceil(result.count / (parseInt(req.query.limit, 10) || 20)),
  }).send(res);
});

const markRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markRead(req.user.id, req.params.id);
  if (!notification) throw ApiError.notFound("Notification not found");
  ApiResponse.success("Notification marked as read", notification).send(res);
});

const markAllRead = catchAsync(async (req, res) => {
  await notificationService.markAllRead(req.user.id);
  ApiResponse.success("All notifications marked as read").send(res);
});

module.exports = { list, markRead, markAllRead };