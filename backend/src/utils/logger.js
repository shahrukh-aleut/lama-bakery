const winston = require("winston");
const path = require("path");
const fs = require("fs");

// Vercel's filesystem is read-only; there the console output is the log.
const toFiles = !process.env.VERCEL;
const logDir = path.resolve(__dirname, "../../logs");
if (toFiles && !fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

const isTest = process.env.NODE_ENV === "test";

const logger = winston.createLogger({
  level: isTest ? "error" : process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    ...(toFiles
      ? [
          new winston.transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error",
          }),
          new winston.transports.File({
            filename: path.join(logDir, "combined.log"),
          }),
        ]
      : []),
  ],
  exceptionHandlers: toFiles
    ? [
        new winston.transports.File({
          filename: path.join(logDir, "exceptions.log"),
        }),
      ]
    : [],
});

logger.stream = {
  write: (message) => logger.http ? logger.http(message.trim()) : logger.info(message.trim()),
};

module.exports = logger;