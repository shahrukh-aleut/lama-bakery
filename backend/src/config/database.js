const { Sequelize } = require("sequelize");
const { env } = require("./env");
const logger = require("../utils/logger");
const { connectionFromUrl } = require("./dbConnection");

// A postgresql:// connection string always means PostgreSQL; otherwise DB_DIALECT decides.
const dialect = connectionFromUrl() ? "postgres" : env.DB_DIALECT === "mariadb" ? "mysql" : env.DB_DIALECT;
const isMysql = dialect === "mysql";

const fromUrl = connectionFromUrl();

const connection = fromUrl || {
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  ssl: process.env.DB_SSL === "true" ? { require: true, rejectUnauthorized: false } : false,
};

const sequelize = new Sequelize(connection.database, connection.username, connection.password, {
  host: connection.host,
  port: connection.port,
  dialect,
  // Required explicitly so the serverless bundle includes the driver.
  dialectModule: isMysql ? require("mysql2") : require("pg"),
  // Orders and sales are stored in UTC; the dashboard converts to Indian time.
  ...(isMysql ? { timezone: "+00:00" } : {}),
  logging: (msg) => logger.debug(msg),
  define: {
    underscored: true,
    freezeTableName: false,
  },
  // Each serverless instance keeps only a few connections.
  // A long-running server keeps idle connections for 4 minutes: opening a new
  // one to a distant database takes more than a second.
  pool: process.env.VERCEL
    ? { max: 3, min: 0, acquire: 30000, idle: 5000 }
    : { max: 10, min: 0, acquire: 30000, idle: 240000 },
  dialectOptions: isMysql
    ? { connectTimeout: 20000, ...(connection.ssl ? { ssl: connection.ssl } : {}) }
    : { keepAlive: true, ...(connection.ssl ? { ssl: connection.ssl } : {}) },
});

module.exports = sequelize;
