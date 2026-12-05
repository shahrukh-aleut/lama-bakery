const crypto = require("crypto");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const { hashPassword, comparePassword } = require("../utils/password");
const { generateToken } = require("../utils/generateToken");
const emailService = require("./email.service");

// Password authentication is for admins only. Customers use otp.service.js.
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const safeUser = (user) => {
  const json = user.toJSON();
  delete json.passwordHash;
  delete json.resetPasswordToken;
  delete json.resetPasswordExpires;
  return json;
};

const adminLogin = async ({ email, password }) => {
  const user = await db.User.unscoped().findOne({ where: { email, role: "ADMIN" } });
  if (!user || !user.passwordHash) throw ApiError.unauthorized("Invalid email or password");

  if (user.status !== "ACTIVE") {
    throw ApiError.forbidden("Account is not active. Please contact support.");
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw ApiError.forbidden("Account temporarily locked. Try again later.");
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_ATTEMPTS) {
      user.lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    throw ApiError.unauthorized("Invalid email or password");
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  return { user: safeUser(user), token: generateToken(user) };
};

const forgotPassword = async (email) => {
  const user = await db.User.findOne({ where: { email, role: "ADMIN" } });
  if (!user) return; // do not reveal existence
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  await emailService.sendPasswordResetEmail(email, token).catch(() => undefined);
};

const resetPassword = async ({ token, password }) => {
  const hashed = crypto.createHash("sha256").update(token).digest("hex");
  const user = await db.User.unscoped().findOne({
    where: { resetPasswordToken: hashed, role: "ADMIN" },
  });
  if (!user || !user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
    throw ApiError.badRequest("Invalid or expired reset token");
  }
  user.passwordHash = await hashPassword(password);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  await user.save();
};

const changePassword = async (admin, { currentPassword, newPassword }) => {
  const full = await db.User.unscoped().findByPk(admin.id);
  if (!full.passwordHash || !(await comparePassword(currentPassword, full.passwordHash))) {
    throw ApiError.badRequest("Current password is incorrect");
  }
  full.passwordHash = await hashPassword(newPassword);
  await full.save();
};

module.exports = {
  adminLogin,
  forgotPassword,
  resetPassword,
  changePassword,
  safeUser,
  MAX_ATTEMPTS,
  LOCK_MINUTES,
};
