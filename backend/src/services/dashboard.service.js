const { QueryTypes } = require("sequelize");
const db = require("../models");
const { isMysql, quote } = require("../utils/dialect");

// COUNT and SUM come back as strings (PostgreSQL bigint, MySQL decimal), so the
// numeric columns are converted here instead of with PostgreSQL's ::int / ::float.
const toNumbers = (row, fields) => {
  const out = { ...row };
  for (const field of fields) out[field] = Number(out[field] || 0);
  return out;
};
const numbers = (rows, fields) => rows.map((row) => toNumbers(row, fields));

const query = (sql, replacements) =>
  db.sequelize.query(sql, { replacements, type: QueryTypes.SELECT });

const overview = async () => {
  const [[revenueRow], [totalOrders], statusCounts, [customers], [products], paymentStats] = await Promise.all([
    query(`SELECT COALESCE(SUM(total_amount),0) AS revenue FROM orders WHERE payment_status = 'PAID'`),
    query(`SELECT COUNT(*) AS count FROM orders`),
    query(`SELECT order_status AS status, COUNT(*) AS count FROM orders GROUP BY order_status`),
    query(`SELECT COUNT(*) AS count FROM users WHERE role = 'CUSTOMER'`),
    query(`SELECT COUNT(*) AS count FROM products WHERE is_active = true`),
    query(
      `SELECT payment_method AS method, COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS amount
       FROM orders WHERE payment_status = 'PAID' GROUP BY payment_method`
    ),
  ]);

  const byStatus = statusCounts.reduce((acc, r) => {
    acc[r.status] = Number(r.count);
    return acc;
  }, {});

  const stats = numbers(paymentStats, ["count", "amount"]);
  const online = stats.find((p) => p.method === "RAZORPAY") || { count: 0, amount: 0 };
  const cod = stats.find((p) => p.method === "COD") || { count: 0, amount: 0 };

  return {
    revenue: Number(revenueRow.revenue),
    totalOrders: Number(totalOrders.count),
    ordersByStatus: {
      pending: byStatus.PENDING || 0,
      confirmed: byStatus.CONFIRMED || 0,
      processing: byStatus.PROCESSING || 0,
      delivered: byStatus.DELIVERED || 0,
      cancelled: byStatus.CANCELLED || 0,
    },
    totalCustomers: Number(customers.count),
    totalProducts: Number(products.count),
    onlinePayments: { count: online.count, amount: online.amount },
    codOrders: { count: cod.count, amount: cod.amount },
  };
};

const salesByGroup = async (group = "day") => {
  const unit = ["day", "week", "month", "year"].includes(group) ? group : "day";
  const amount = { day: 30, week: 12, month: 12, year: 5 }[unit];
  const since = isMysql
    ? `DATE_SUB(CURRENT_DATE, INTERVAL ${amount} ${unit.toUpperCase()})`
    : `CURRENT_DATE - INTERVAL '${amount} ${unit}s'`;
  const period = isMysql
    ? {
        day: "DATE_FORMAT(created_at, '%Y-%m-%d')",
        week: "DATE_FORMAT(DATE_SUB(DATE(created_at), INTERVAL WEEKDAY(created_at) DAY), '%Y-%m-%d')",
        month: "DATE_FORMAT(created_at, '%Y-%m-01')",
        year: "DATE_FORMAT(created_at, '%Y-01-01')",
      }[unit]
    : `to_char(date_trunc('${unit}', created_at), 'YYYY-MM-DD')`;
  const rows = await query(
    `SELECT ${period} AS period, COUNT(*) AS orders, COALESCE(SUM(total_amount),0) AS revenue
     FROM orders
     WHERE payment_status = 'PAID' AND created_at >= ${since}
     GROUP BY ${period} ORDER BY period`
  );
  return numbers(rows, ["orders", "revenue"]);
};

const revenueTrend = async (days = 30) => {
  const span = Math.max(1, Math.min(Number(days) || 30, 366));
  const day = isMysql ? "DATE_FORMAT(created_at, '%Y-%m-%d')" : "to_char(created_at, 'YYYY-MM-DD')";
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (span - 1));
  const rows = await query(
    `SELECT ${day} AS date, COALESCE(SUM(total_amount),0) AS revenue
     FROM orders
     WHERE payment_status = 'PAID' AND created_at >= :since
     GROUP BY ${day}`,
    { since }
  );
  const byDate = new Map(rows.map((r) => [r.date, Number(r.revenue)]));
  // Days without a paid order still appear, with zero revenue.
  return Array.from({ length: span }, (_, i) => {
    const d = new Date(since);
    d.setUTCDate(d.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    return { date, revenue: byDate.get(date) || 0 };
  });
};

const topProducts = async (limit = 10) =>
  numbers(
    await query(
      `SELECT oi.product_name AS name, oi.category,
              SUM(oi.quantity) AS quantity,
              COALESCE(SUM(oi.subtotal),0) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.payment_status = 'PAID'
       GROUP BY oi.product_name, oi.category
       ORDER BY quantity DESC
       LIMIT :limit`,
      { limit: Number(limit) }
    ),
    ["quantity", "revenue"]
  );

const topCategories = async (limit = 10) =>
  numbers(
    await query(
      `SELECT oi.category,
              SUM(oi.quantity) AS quantity,
              COALESCE(SUM(oi.subtotal),0) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.payment_status = 'PAID'
       GROUP BY oi.category
       ORDER BY quantity DESC
       LIMIT :limit`,
      { limit: Number(limit) }
    ),
    ["quantity", "revenue"]
  );

const recentOrders = async (limit = 10) =>
  query(
    `SELECT o.id, o.order_number AS ${quote("orderNumber")}, o.order_status AS ${quote("orderStatus")},
            o.payment_status AS ${quote("paymentStatus")}, o.payment_method AS ${quote("paymentMethod")},
            o.total_amount AS ${quote("totalAmount")}, o.created_at AS ${quote("createdAt")},
            u.name AS ${quote("customerName")}
     FROM orders o
     LEFT JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC
     LIMIT :limit`,
    { limit: Number(limit) }
  );

/* ---------------- One call that feeds the whole dashboard ---------------- */

const SHOP_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// The periods are whole days (or months for a year) in the shop's own timezone.
const periodFor = (days, now = new Date()) => {
  const today = new Date(now.getTime() + IST_OFFSET_MS); // read with getUTC*
  const [y, m, d] = [today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()];
  const monthly = days >= 365;
  const keys = [];
  if (monthly) {
    for (let i = 11; i >= 0; i -= 1) keys.push(Date.UTC(y, m - i, 1));
  } else {
    for (let i = days - 1; i >= 0; i -= 1) keys.push(Date.UTC(y, m, d) - i * DAY_MS);
  }
  const previousStart = monthly ? Date.UTC(y, m - 23, 1) : keys[0] - days * DAY_MS;
  return {
    unit: monthly ? "month" : "day",
    keys: keys.map((key) => new Date(key).toISOString().slice(0, 10)),
    from: new Date(keys[0] - IST_OFFSET_MS),
    previousFrom: new Date(previousStart - IST_OFFSET_MS),
  };
};

const select = query;

const summary = async (days = 30) => {
  const { unit, keys, from, previousFrom } = periodFor(days);
  // Days and months are read in Indian time. MySQL stores UTC, so it is shifted by +05:30.
  const local = isMysql ? "CONVERT_TZ(created_at, '+00:00', '+05:30')" : `created_at AT TIME ZONE '${SHOP_TIMEZONE}'`;
  const bucket = isMysql
    ? `DATE_FORMAT(${local}, ${unit === "month" ? "'%Y-%m-01'" : "'%Y-%m-%d'"})`
    : `to_char(date_trunc('${unit}', ${local}), 'YYYY-MM-DD')`;
  const orderTotals = `SUM(CASE WHEN order_status <> 'CANCELLED' THEN 1 ELSE 0 END) AS orders,
       COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN total_amount ELSE 0 END), 0) AS revenue,
       SUM(CASE WHEN order_status = 'PENDING' THEN 1 ELSE 0 END) AS pending`;

  const [orderRows, customerRows, [previous], [now], categories, products, recent] = await Promise.all([
    select(`SELECT ${bucket} AS bucket, ${orderTotals} FROM orders WHERE created_at >= :from GROUP BY 1`, { unit, from }),
    select(`SELECT ${bucket} AS bucket, COUNT(*) AS customers FROM users
            WHERE role = 'CUSTOMER' AND created_at >= :from GROUP BY 1`, { unit, from }),
    select(`SELECT ${orderTotals},
              (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER'
                 AND created_at >= :previousFrom AND created_at < :from) AS customers
            FROM orders WHERE created_at >= :previousFrom AND created_at < :from`, { previousFrom, from }),
    select(`SELECT (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER') AS customers,
                   (SELECT COUNT(*) FROM orders WHERE order_status = 'PENDING') AS pending`),
    select(`SELECT oi.category, SUM(oi.quantity) AS quantity, COALESCE(SUM(oi.subtotal), 0) AS amount
            FROM order_items oi JOIN orders o ON o.id = oi.order_id
            WHERE o.order_status <> 'CANCELLED' AND o.created_at >= :from
            GROUP BY oi.category ORDER BY amount DESC`, { from }),
    select(`SELECT t.name, t.orders, t.quantity, p.slug,
              (SELECT i.image_url FROM product_images i WHERE i.product_id = t.product_id
                 ORDER BY i.display_order LIMIT 1) AS ${quote("imageUrl")}
            FROM (SELECT oi.product_id, MAX(oi.product_name) AS name,
                         COUNT(DISTINCT oi.order_id) AS orders, SUM(oi.quantity) AS quantity
                  FROM order_items oi JOIN orders o ON o.id = oi.order_id
                  WHERE o.order_status <> 'CANCELLED' AND o.created_at >= :from
                  GROUP BY oi.product_id
                  ORDER BY orders DESC, quantity DESC LIMIT 4) t
            LEFT JOIN products p ON p.id = t.product_id
            ORDER BY t.orders DESC, t.quantity DESC`, { from }),
    recentOrders(5),
  ]);

  const ordersBy = new Map(orderRows.map((r) => [r.bucket, toNumbers(r, ["orders", "revenue", "pending"])]));
  const customersBy = new Map(customerRows.map((r) => [r.bucket, Number(r.customers)]));
  const series = keys.map((date) => ({
    date,
    orders: ordersBy.get(date)?.orders || 0,
    revenue: ordersBy.get(date)?.revenue || 0,
    pending: ordersBy.get(date)?.pending || 0,
    customers: customersBy.get(date) || 0,
  }));
  const sum = (field) => series.reduce((total, row) => total + row[field], 0);

  return {
    range: { days, unit },
    totals: {
      orders: sum("orders"),
      revenue: Math.round(sum("revenue") * 100) / 100,
      newCustomers: sum("customers"),
      customers: Number(now.customers),
      pending: Number(now.pending),
    },
    previous: {
      orders: Number(previous.orders || 0),
      revenue: Number(previous.revenue || 0),
      newCustomers: Number(previous.customers || 0),
    },
    series,
    categories: numbers(categories, ["quantity", "amount"]),
    topProducts: numbers(products, ["orders", "quantity"]),
    recentOrders: recent,
  };
};

module.exports = {
  summary,
  periodFor,
  overview,
  salesByGroup,
  revenueTrend,
  topProducts,
  topCategories,
  recentOrders,
};