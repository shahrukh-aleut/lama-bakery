const {
  UniqueConstraintError,
  ValidationError,
  DatabaseError,
  ForeignKeyConstraintError,
} = require("sequelize");
const { MulterError } = require("multer");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (error instanceof MulterError) {
    const reasons = {
      LIMIT_FILE_SIZE: "Each photo must be 100 KB or smaller",
      LIMIT_FILE_COUNT: "Too many photos at once",
      LIMIT_UNEXPECTED_FILE: "Too many photos at once",
    };
    error = ApiError.badRequest(reasons[error.code] || "The upload could not be read");
  } else if (error instanceof UniqueConstraintError) {
    error = ApiError.conflict(
      "A record with the same unique value already exists",
      (error.errors || []).map((e) => ({ field: e.path, message: e.message }))
    );
  } else if (error instanceof ValidationError) {
    error = ApiError.unprocessable(
      "Validation failed",
      (error.errors || []).map((e) => ({ field: e.path, message: e.message }))
    );
  } else if (error instanceof ForeignKeyConstraintError) {
    error = ApiError.badRequest("Related record not found or in use");
  } else if (error instanceof DatabaseError) {
    logger.error("Database error", error);
    error = ApiError.internal("Database error occurred");
  }

  if (!(error instanceof ApiError)) {
    logger.error(error);
    error = ApiError.internal("Something went wrong");
  }

  if (error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl}`, error);
  }

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(error.errors && error.errors.length ? { errors: error.errors } : {}),
  });
};

module.exports = errorHandler;