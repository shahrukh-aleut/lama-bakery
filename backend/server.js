const app = require("./src/app");
const db = require("./src/models");
const { env } = require("./src/config/env");
const logger = require("./src/utils/logger");
const dbStatus = require("./src/utils/dbStatus");
const { runPendingMigrations } = require("./src/utils/migrateOnStart");

// The server starts listening first. If the database cannot be reached it keeps
// retrying instead of exiting, so the host never shows a blank 503 and /health
// says what is wrong.
// For a host with no terminal: AUTO_MIGRATE=true creates the tables at start-up.
const createTables = async () => {
  if (process.env.AUTO_MIGRATE !== "true") return;
  dbStatus.tables = "creating";
  try {
    const applied = await runPendingMigrations(db.sequelize, (message) => logger.info(message));
    dbStatus.tables = "ready";
    dbStatus.tablesErrorCode = null;
    logger.info(applied.length ? `Created tables: ${applied.length} migrations applied` : "Tables are up to date");
  } catch (error) {
    dbStatus.tables = "failed";
    dbStatus.tablesErrorCode = error.original?.code || error.parent?.code || error.name;
    logger.error(`Could not create the tables (${dbStatus.tablesErrorCode}): ${error.message}`);
  }
};

const connectDatabase = async () => {
  dbStatus.attempts += 1;
  try {
    await db.sequelize.authenticate();
    dbStatus.connected = true;
    dbStatus.errorCode = null;
    logger.info("Database connection established successfully");
    await createTables();
  } catch (error) {
    dbStatus.connected = false;
    dbStatus.errorCode = error.original?.code || error.parent?.code || error.name;
    logger.error(`Database connection failed (${dbStatus.errorCode}): ${error.message}`);
    setTimeout(connectDatabase, Math.min(60000, 5000 * dbStatus.attempts));
  }
};

const start = () => {
  const server = app.listen(env.PORT, () => {
    logger.info(`Lama Bakery API running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await db.sequelize.close();
      logger.info("Closed out remaining connections");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  connectDatabase();
};

start();
