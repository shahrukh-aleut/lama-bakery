const { Op } = require("sequelize");
const { env } = require("../config/env");
const { connectionFromUrl } = require("../config/dbConnection");

// A postgresql:// connection string always means PostgreSQL; otherwise DB_DIALECT decides.
const dialect = connectionFromUrl() ? "postgres" : env.DB_DIALECT === "mariadb" ? "mysql" : env.DB_DIALECT;
const isPostgres = dialect === "postgres";
const isMysql = dialect === "mysql";

// MySQL's default collation already ignores case, so a plain LIKE is enough there.
const likeOp = isPostgres ? Op.iLike : Op.like;

// Quotes a table alias or column name for the current database.
const quote = (name) => (isMysql ? `\`${name}\`` : `"${name}"`);

module.exports = { dialect, isPostgres, isMysql, likeOp, quote };
