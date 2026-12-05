const crypto = require("crypto");
const { Op, literal, UniqueConstraintError } = require("sequelize");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const { env, isDev } = require("../config/env");
const { generateToken } = require("../utils/generateToken");
const { safeUser } = require("./auth.service");
const emailService = require("./email.service");

const OTP_LENGTH = 6;
const OTP_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_VERIFY_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 5;
const HOUR_MS = 60 * 60 * 1000;

const INVALID_OTP = "Invalid or expired OTP";

const generateOtp = () =>
  String(crypto.randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, "0");

// Keyed with the server secret so a database leak alone cannot reveal codes.
const hashOtp = (email, otp) =>
  crypto.createHmac("sha256", env.JWT_SECRET).update(`otp:${email}:${otp}`).digest("hex");

const matches = (a, b) => crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Reserves a send slot for this email, enforcing the cooldown and hourly cap.
const saveOtp = async (email, codeHash) => {
  const now = new Date();
  const fresh = {
    codeHash,
    expiresAt: new Date(now.getTime() + OTP_TTL_MINUTES * 60 * 1000),
    attempts: 0,
    lastSentAt: now,
  };

  const row = await db.LoginOtp.findByPk(email);
  if (!row) {
    try {
      await db.LoginOtp.create({ email, ...fresh, sendCount: 1, windowStartedAt: now });
      return;
    } catch (err) {
      if (!(err instanceof UniqueConstraintError)) throw err;
      throw ApiError.tooMany("An OTP was just sent. Please wait before requesting another.");
    }
  }

  const waitMs = row.lastSentAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000 - now.getTime();
  if (row.codeHash && waitMs > 0) {
    throw ApiError.tooMany(
      `Please wait ${Math.ceil(waitMs / 1000)} seconds before requesting another OTP`
    );
  }

  const newWindow = now.getTime() - row.windowStartedAt.getTime() >= HOUR_MS;
  if (!newWindow && row.sendCount >= MAX_SENDS_PER_HOUR) {
    throw ApiError.tooMany("Too many OTP requests. Please try again after some time.");
  }

  // Matching on the old sendCount means only one of two parallel requests wins.
  const [updated] = await db.LoginOtp.update(
    {
      ...fresh,
      sendCount: newWindow ? 1 : row.sendCount + 1,
      windowStartedAt: newWindow ? now : row.windowStartedAt,
    },
    { where: { email, sendCount: row.sendCount, lastSentAt: row.lastSentAt } }
  );
  if (!updated) {
    throw ApiError.tooMany("An OTP was just sent. Please wait before requesting another.");
  }
};

const requestOtp = async ({ email }) => {
  if (!emailService.isConfigured && !isDev) {
    logger.error("OTP login unavailable: SMTP is not configured");
    throw ApiError.internal("Email service is not configured");
  }

  const otp = generateOtp();
  const codeHash = hashOtp(email, otp);
  await saveOtp(email, codeHash);

  if (!emailService.isConfigured) {
    // Local development only, so login can be tried without an SMTP account.
    logger.warn(`[DEV ONLY] Login OTP for ${email}: ${otp}`);
  } else {
    try {
      await emailService.sendLoginOtp(email, otp, OTP_TTL_MINUTES);
    } catch (err) {
      logger.error(`Could not send login OTP: ${err.message}`);
      // Clearing the code lifts the cooldown so the customer can retry.
      await db.LoginOtp.update({ codeHash: null }, { where: { email, codeHash } });
      throw ApiError.internal("Could not send the OTP email. Please try again.");
    }
  }

  return { expiresInSeconds: OTP_TTL_MINUTES * 60, resendAfterSeconds: RESEND_COOLDOWN_SECONDS };
};

// Checks the code and burns it, so each OTP works exactly once.
const consumeOtp = async (email, otp) => {
  const row = await db.LoginOtp.findByPk(email);
  if (!row || !row.codeHash || row.expiresAt < new Date()) {
    throw ApiError.unauthorized(INVALID_OTP);
  }

  // Count the attempt atomically, before comparing, to stop parallel guessing.
  const [counted] = await db.LoginOtp.update(
    { attempts: literal("attempts + 1") },
    { where: { email, codeHash: row.codeHash, attempts: { [Op.lt]: MAX_VERIFY_ATTEMPTS } } }
  );
  if (!counted) {
    throw ApiError.tooMany("Too many wrong attempts. Please request a new OTP.");
  }

  if (!matches(row.codeHash, hashOtp(email, otp))) {
    throw ApiError.unauthorized(INVALID_OTP);
  }

  const [consumed] = await db.LoginOtp.update(
    { codeHash: null },
    { where: { email, codeHash: row.codeHash } }
  );
  if (!consumed) throw ApiError.unauthorized(INVALID_OTP);
};

// Logs the customer in, creating the account on first sign-in.
const verifyOtp = async ({ email, otp, name }) => {
  await consumeOtp(email, otp);

  let user = await db.User.findOne({ where: { email } });
  let isNewUser = false;

  if (!user) {
    [user, isNewUser] = await db.User.findOrCreate({
      where: { email },
      defaults: {
        name: name || email.split("@")[0].slice(0, 150),
        email,
        role: "CUSTOMER",
        status: "ACTIVE",
        emailVerified: true,
      },
    });
  }

  if (user.role !== "CUSTOMER") {
    throw ApiError.forbidden("Admin accounts must use the admin login");
  }
  if (user.status !== "ACTIVE") {
    throw ApiError.forbidden("Account is not active. Please contact support.");
  }

  user.emailVerified = true;
  user.lastLoginAt = new Date();
  await user.save();

  return { user: safeUser(user), token: generateToken(user), isNewUser };
};

module.exports = {
  requestOtp,
  verifyOtp,
  generateOtp,
  hashOtp,
  OTP_TTL_MINUTES,
  RESEND_COOLDOWN_SECONDS,
  MAX_VERIFY_ATTEMPTS,
  MAX_SENDS_PER_HOUR,
};
