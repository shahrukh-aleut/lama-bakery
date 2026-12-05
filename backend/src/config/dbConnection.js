/**
 * Reads a single-line connection string (for example from Neon) from
 * DATABASE_URL or postgresql_api. Returns null when neither is set, and the
 * DB_HOST / DB_NAME / ... settings are used instead.
 */
const connectionFromUrl = (env = process.env) => {
  // Tests wipe and rebuild their database, so they must never reach this one.
  if (env.NODE_ENV === "test") return null;

  const value = (env.DATABASE_URL || env.postgresql_api || "").trim();
  if (!value) return null;

  let url;
  try {
    url = new URL(value);
  } catch {
    // The value holds a password, so it is never included in the message.
    throw new Error("The database connection string in .env is not a valid URL");
  }
  if (!/^postgres(ql)?:$/.test(url.protocol)) {
    throw new Error("The database connection string must start with postgresql://");
  }

  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const useSsl = !local && url.searchParams.get("sslmode") !== "disable";

  return {
    host: url.hostname,
    port: Number(url.port) || 5432,
    database: decodeURIComponent(url.pathname.slice(1)),
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    // The server certificate is verified.
    ssl: useSsl ? { require: true, rejectUnauthorized: true } : false,
  };
};

module.exports = { connectionFromUrl };
