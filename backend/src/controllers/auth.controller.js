const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/auth.service");
const otpService = require("../services/otp.service");
const googleService = require("../services/google.service");

const requestOtp = catchAsync(async (req, res) => {
  const result = await otpService.requestOtp(req.body);
  ApiResponse.success("OTP sent to your email", result).send(res);
});

const verifyOtp = catchAsync(async (req, res) => {
  const result = await otpService.verifyOtp(req.body);
  ApiResponse.success("Login successful", result).send(res);
});

const adminLogin = catchAsync(async (req, res) => {
  const result = await authService.adminLogin(req.body);
  await require("../services/adminActivity.service")
    .log({
      adminId: result.user.id,
      action: "ADMIN_LOGIN",
      entityType: "User",
      entityId: result.user.id,
      ip: req.ip,
    })
    .catch(() => undefined);
  ApiResponse.success("Admin login successful", result).send(res);
});

const google = catchAsync(async (req, res) => {
  const result = await googleService.googleLogin(req.body);
  ApiResponse.success("Google login successful", result).send(res);
});

const forgotPassword = catchAsync(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  ApiResponse.success("If the email exists, a reset link has been sent").send(res);
});

const resetPassword = catchAsync(async (req, res) => {
  await authService.resetPassword(req.body);
  ApiResponse.success("Password reset successful").send(res);
});

const changePassword = catchAsync(async (req, res) => {
  await authService.changePassword(req.user, req.body);
  ApiResponse.success("Password changed successfully").send(res);
});

const me = catchAsync(async (req, res) => {
  const profile = await require("../services/customer.service").getProfile(req.user.id);
  ApiResponse.success("Profile fetched successfully", profile).send(res);
});

module.exports = {
  requestOtp,
  verifyOtp,
  adminLogin,
  google,
  forgotPassword,
  resetPassword,
  changePassword,
  me,
};
