const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const { corsOrigins } = require("./config/env");
const { generalLimiter } = require("./middlewares/rateLimiter");
const routes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const logger = require("./utils/logger");
const dbStatus = require("./utils/dbStatus");
const ApiError = require("./utils/ApiError");
const photoController = require("./controllers/photo.controller");
const { validate } = require("./middlewares/validate");
const { idParam } = require("./validators/common");

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
// Browsers may call the API from the website, or from this server itself (API
// docs). Anything else gets a clear 403.
const sameServer = (origin, req) => {
  try {
    return new URL(origin).host === req.get("host");
  } catch {
    return false;
  }
};
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (!origin || corsOrigins.includes(origin) || sameServer(origin, req)) return next();
  return next(ApiError.forbidden("This website is not allowed to use the API"));
});
app.use(cors({ origin: true, credentials: true }));

app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buf) => {
      if (buf && buf.length) req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Product photos, read from the database. Mounted before the rate limiter (a
// product page loads dozens), and readable by the website on another origin.
app.get(
  "/images/db/:id",
  helmet.crossOriginResourcePolicy({ policy: "cross-origin" }),
  validate({ params: idParam }),
  photoController.show
);

app.use(generalLimiter);

app.get("/health", (req, res) =>
  res.status(200).json({
    success: true,
    message: "Lama Bakery API is running",
    database: dbStatus.connected ? "connected" : "not connected",
    // only the error code (for example ER_ACCESS_DENIED_ERROR), never details
    ...(dbStatus.connected ? {} : { databaseError: dbStatus.errorCode, attempts: dbStatus.attempts }),
    ...(dbStatus.tables ? { tables: dbStatus.tables, ...(dbStatus.tablesErrorCode ? { tablesError: dbStatus.tablesErrorCode } : {}) } : {}),
  })
);

// The API documentation is built the first time somebody opens it.
let docs;
app.use("/api-docs", (req, res, next) => {
  if (!docs) {
    const swagger = require("./config/swagger");
    docs = express.Router().use(swagger.serve, swagger.setup);
  }
  docs(req, res, next);
});

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection", reason);
});

module.exports = app;