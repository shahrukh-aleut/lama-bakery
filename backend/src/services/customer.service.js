const { Op } = require("sequelize");
const { likeOp, quote, isPostgres } = require("../utils/dialect");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const { safeUser } = require("./auth.service");
const { buildPagination } = require("../utils/pagination");

const getProfile = async (userId) => {
  const [user, ordersCount, addressCount, totalSpent] = await Promise.all([
    db.User.unscoped().findByPk(userId),
    db.Order.count({ where: { userId } }),
    db.Address.count({ where: { userId } }),
    db.Order.sum("totalAmount", { where: { userId, paymentStatus: "PAID" } }),
  ]);
  if (!user) throw ApiError.notFound("User not found");

  return {
    ...safeUser(user),
    stats: {
      totalOrders: ordersCount,
      totalAddresses: addressCount,
      totalSpent: Number(totalSpent || 0),
    },
  };
};

const updateProfile = async (userId, data) => {
  const user = await db.User.unscoped().findByPk(userId);
  if (!user) throw ApiError.notFound("User not found");
  const allowed = {};
  if (data.name !== undefined) allowed.name = data.name;
  if (data.phone !== undefined) allowed.phone = data.phone;
  if (data.profileImage !== undefined) allowed.profileImage = data.profileImage;
  await user.update(allowed);
  return safeUser(user);
};

const adminList = async ({ page = 1, limit = 20, search } = {}) => {
  const where = { role: "CUSTOMER" };
  if (search) {
    where[Op.or] = [
      { name: { [likeOp]: `%${search}%` } },
      { email: { [likeOp]: `%${search}%` } },
      { phone: { [likeOp]: `%${search}%` } },
    ];
  }
  const offset = (page - 1) * limit;
  const { rows, count } = await db.User.findAndCountAll({
    where,
    attributes: {
      exclude: ["passwordHash", "resetPasswordToken", "resetPasswordExpires"],
      include: [
        [db.sequelize.literal(`(SELECT CAST(COUNT(*) AS ${isPostgres ? "INTEGER" : "SIGNED"}) FROM orders o WHERE o.user_id = ${quote("User")}.${quote("id")})`), "orderCount"],
      ],
    },
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const adminGet = async (id) => {
  const [user, addresses, orders, ordersCount, totalSpent] = await Promise.all([
    db.User.unscoped().findOne({ where: { id, role: "CUSTOMER" } }),
    db.Address.findAll({
      where: { userId: id },
      order: [["isDefault", "DESC"], ["createdAt", "DESC"]],
    }),
    db.Order.findAll({
      where: { userId: id },
      attributes: ["id", "orderNumber", "orderStatus", "paymentStatus", "totalAmount", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 20,
    }),
    db.Order.count({ where: { userId: id } }),
    db.Order.sum("totalAmount", { where: { userId: id, paymentStatus: "PAID" } }),
  ]);
  if (!user) throw ApiError.notFound("Customer not found");

  return {
    ...safeUser(user),
    stats: { totalOrders: ordersCount, totalSpent: Number(totalSpent || 0) },
    recentOrders: orders,
    addresses,
  };
};

const adminUpdateStatus = async (id, status) => {
  const user = await db.User.findOne({ where: { id, role: "CUSTOMER" } });
  if (!user) throw ApiError.notFound("Customer not found");
  await user.update({ status });
  return safeUser(user);
};

const adminCustomerOrders = async (id, { page = 1, limit = 20 } = {}) => {
  const where = { userId: id };
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Order.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

module.exports = {
  getProfile,
  updateProfile,
  adminList,
  adminGet,
  adminUpdateStatus,
  adminCustomerOrders,
};