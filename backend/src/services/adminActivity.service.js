const db = require("../models");

const log = async ({ adminId, action, entityType, entityId, metadata, ip }, transaction) =>
  db.AdminActivityLog.create(
    { adminId, action, entityType, entityId, metadata, ipAddress: ip },
    { transaction }
  );

const list = async ({ page, limit, entityType, adminId } = {}) => {
  // These arrive as query-string text; the database needs real numbers.
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const where = {};
  if (entityType) where.entityType = entityType;
  if (adminId) where.adminId = adminId;
  const offset = (page - 1) * limit;
  const { rows, count } = await db.AdminActivityLog.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, count };
};

module.exports = { log, list };