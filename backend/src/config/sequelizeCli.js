const { config } = require("dotenv");
config();

const { connectionFromUrl } = require("./dbConnection");

const isMysql = ["mysql", "mariadb"].includes(process.env.DB_DIALECT);

const common = {
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "lama_bakery",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || (isMysql ? 3306 : 5432),
  dialect: isMysql ? "mysql" : process.env.DB_DIALECT || "postgres",
  ...(isMysql ? { dialectModule: require("mysql2"), timezone: "+00:00" } : {}),
  logging: false,
  define: {
    underscored: true,
    freezeTableName: false,
  },
  dialectOptions: isMysql
    ? {}
    : { ssl: process.env.DB_SSL === "true" ? { require: true, rejectUnauthorized: false } : false },
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
};

// A connection string, when set, replaces the DB_* settings (never for tests).
const fromUrl = connectionFromUrl({ ...process.env, NODE_ENV: process.env.NODE_ENV || "development" });
// A postgresql:// address means PostgreSQL. The MySQL-only options are left out
// completely: a key set to undefined would still replace Sequelize's own default
// (timezone), and PostgreSQL then refuses to connect.
const { dialectModule, timezone, ...base } = common;
const { ssl, ...address } = fromUrl || {};
const main = fromUrl
  ? { ...base, ...address, dialect: "postgres", dialectOptions: { ssl } }
  : common;

module.exports = {
  development: { ...main },
  test: { ...common, database: process.env.DB_NAME_TEST || "lama_bakery_test" },
  production: { ...main },
};