const fs = require("fs");
const path = require("path");
const { Sequelize } = require("sequelize");

const FOLDER = path.resolve(__dirname, "../migrations");
// The same table sequelize-cli keeps, so "npm run migrate" and this agree.
const TABLE = "SequelizeMeta";

/*
 * Applies every migration that has not run yet, oldest first. For a host with no
 * terminal: switch it on with AUTO_MIGRATE=true and the tables are created when
 * the server starts. Running it again does nothing.
 */
async function runPendingMigrations(sequelize, log = () => undefined) {
  const queryInterface = sequelize.getQueryInterface();

  const tables = (await queryInterface.showAllTables()).map((t) => String(t.tableName || t).toLowerCase());
  if (!tables.includes(TABLE.toLowerCase())) {
    await queryInterface.createTable(TABLE, { name: { type: Sequelize.STRING(255), allowNull: false, primaryKey: true } });
  }

  const quoted = queryInterface.quoteIdentifier(TABLE);
  const [rows] = await sequelize.query(`SELECT name FROM ${quoted}`);
  const done = new Set(rows.map((row) => row.name));

  const pending = fs
    .readdirSync(FOLDER)
    .filter((file) => file.endsWith(".js") && !done.has(file))
    .sort();

  for (const file of pending) {
    log(`Applying migration ${file}`);
    // eslint-disable-next-line no-await-in-loop
    await require(path.join(FOLDER, file)).up(queryInterface, Sequelize);
    // recorded only after it worked, so a failed one is tried again next time
    // eslint-disable-next-line no-await-in-loop
    await queryInterface.bulkInsert(TABLE, [{ name: file }]);
  }
  return pending;
}

module.exports = { runPendingMigrations };
