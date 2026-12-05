// Checks the MySQL login from backend/.env and says what to fix.
//   node scripts/checkDatabase.js
// The password is never printed.
const path = require("path");
const dns = require("dns").promises;
const net = require("net");

require("dotenv").config({ path: path.resolve(__dirname, "../.env"), quiet: true });
const mysql = require("mysql2/promise");

const { DB_HOST: host, DB_PORT: port = "3306", DB_USER: user, DB_PASSWORD: password, DB_NAME: database } = process.env;

const reach = (address) =>
  new Promise((resolve) => {
    const socket = net.connect({ host: address, port: Number(port) });
    const done = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.setTimeout(8000, () => done(false));
  });

const HELP = {
  ER_ACCESS_DENIED_ERROR: [
    "The server is reachable, but it refused this user and password. Two usual reasons:",
    "  1. This computer is not allowed in. In hPanel: Websites > Manage > Databases > Remote MySQL,",
    "     choose the database and add the IP address shown above in the error (or 'Any Host' to test).",
    "  2. The password is wrong. In hPanel > Databases > Management, set a new password for the user",
    "     (letters and numbers only), copy it into DB_PASSWORD in backend/.env, and run this again.",
  ],
  ER_DBACCESS_DENIED_ERROR: ["The user exists but is not attached to this database. In hPanel, add the user to the database."],
  ER_BAD_DB_ERROR: ["The login works but there is no database with this name. Check DB_NAME in backend/.env."],
  ENOTFOUND: ["The server name was not found. Check DB_HOST in backend/.env."],
  ETIMEDOUT: ["The server did not answer. Check DB_HOST and DB_PORT, and that Remote MySQL is switched on."],
  ECONNREFUSED: ["The server refused the connection. Check DB_HOST and DB_PORT."],
};

(async () => {
  const missing = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"].filter((key) => !process.env[key]);
  if (missing.length) {
    console.log(`Fill these in backend/.env first: ${missing.join(", ")}`);
    process.exit(1);
  }
  console.log(`Server ${host}:${port}, user ${user}, database ${database}`);
  const addresses = await dns.lookup(host, { all: true }).catch(() => []);
  for (const a of addresses) console.log(`  ${a.address} (IPv${a.family}): ${(await reach(a.address)) ? "reachable" : "NOT reachable"}`);

  try {
    const connection = await mysql.createConnection({ host, port: Number(port), user, password, database, connectTimeout: 15000 });
    const [[info]] = await connection.query("SELECT VERSION() AS version");
    const [tables] = await connection.query("SHOW TABLES");
    console.log(`LOGIN OK. MySQL ${info.version}, ${tables.length} tables${tables.length ? "" : " (empty: run the migrations)"}.`);
    await connection.end();
  } catch (err) {
    console.log(`\nFAILED: ${err.code || "error"}: ${String(err.sqlMessage || err.message).split(password).join("***")}\n`);
    for (const line of HELP[err.code] || ["See the message above."]) console.log(line);
    process.exit(1);
  }
})();
