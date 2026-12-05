const ApiError = require("../utils/ApiError");
const { verifyAuthToken } = require("../utils/generateToken");
const db = require("../models");

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

    if (!token) {
      throw ApiError.unauthorized("Authentication required. No token provided.");
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (err) {
      throw ApiError.unauthorized(
        err.name === "TokenExpiredError" ? "Token expired" : "Invalid token"
      );
    }

    const user = await db.User.unscoped().findByPk(decoded.userId);
    if (!user) throw ApiError.unauthorized("User no longer exists");
    if (user.status !== "ACTIVE") throw ApiError.forbidden("Account is not active");

    req.user = user;
    req.token = token;
    return next();
  } catch (err) {
    return next(err);
  }
};

const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return next();
  try {
    return await authenticate(req, res, next);
  } catch (err) {
    return next();
  }
};

module.exports = { authenticate, optionalAuth };