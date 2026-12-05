const { QueryTypes } = require("sequelize");
const { isMysql } = require("./dialect");

// Order numbers look like LB-20261201-0001: the date in the shop's timezone,
// then that day's running number, which starts again at 0001 every day.
const SHOP_TIMEZONE = "Asia/Kolkata";

const shopDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: SHOP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const orderPrefix = (now = new Date()) => `LB-${shopDate.format(now).replace(/-/g, "")}-`;

// Must be called inside the transaction that creates the order. Orders placed at
// the same moment wait for each other here, so two never get the same number.
const nextOrderNumber = async (sequelize, transaction, now = new Date()) => {
  const prefix = orderPrefix(now);
  if (isMysql) {
    // Orders already stored for today (this also covers numbers added by hand).
    const [seen] = await sequelize.query(
      `SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(order_number, '-', -1) AS UNSIGNED)), 0) AS last
       FROM orders WHERE order_number LIKE :like AND order_number REGEXP :shape`,
      { replacements: { like: `${prefix}%`, shape: `^${prefix}[0-9]{4,6}$` }, transaction, type: QueryTypes.SELECT }
    );
    // The counter row stays locked until this order's transaction ends, so two
    // orders at the same moment cannot get the same number.
    await sequelize.query(
      `INSERT INTO order_counters (prefix, last_number) VALUES (:prefix, :next)
       ON DUPLICATE KEY UPDATE last_number = GREATEST(last_number, :last) + 1`,
      { replacements: { prefix, next: Number(seen.last) + 1, last: Number(seen.last) }, transaction }
    );
    const [counter] = await sequelize.query("SELECT last_number FROM order_counters WHERE prefix = :prefix", {
      replacements: { prefix },
      transaction,
      type: QueryTypes.SELECT,
    });
    return `${prefix}${String(Number(counter.last_number)).padStart(4, "0")}`;
  }
  await sequelize.query("SELECT pg_advisory_xact_lock(hashtext(:prefix))", {
    replacements: { prefix },
    transaction,
  });
  // orders from before this numbering end in 8 random characters and are ignored
  const [row] = await sequelize.query(
    `SELECT COALESCE(MAX(split_part(order_number, '-', 3)::int), 0) AS last
     FROM orders WHERE order_number ~ :shape`,
    { replacements: { shape: `^${prefix}[0-9]{4,6}$` }, transaction, type: QueryTypes.SELECT }
  );
  return `${prefix}${String(Number(row.last) + 1).padStart(4, "0")}`;
};

module.exports = { orderPrefix, nextOrderNumber };
