const db = require("../models");

const create = async (payload, transaction) =>
  db.Notification.create(payload, { transaction });

const listForUser = async (userId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Notification.findAndCountAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, count };
};

const markRead = async (userId, id) => {
  const notification = await db.Notification.findOne({ where: { id, userId } });
  if (!notification) return null;
  notification.isRead = true;
  await notification.save();
  return notification;
};

const markAllRead = async (userId) =>
  db.Notification.update({ isRead: true }, { where: { userId, isRead: false } });

module.exports = { create, listForUser, markRead, markAllRead };