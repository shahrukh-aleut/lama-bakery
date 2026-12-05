const db = require("../models");
const ApiError = require("../utils/ApiError");

const list = async (userId) =>
  db.Address.findAll({
    where: { userId },
    order: [
      ["isDefault", "DESC"],
      ["createdAt", "DESC"],
    ],
  });

const create = async (userId, data) => {
  const count = await db.Address.count({ where: { userId } });
  const makeDefault = data.isDefault || count === 0;
  if (makeDefault) {
    await db.Address.update({ isDefault: false }, { where: { userId } });
  }
  return db.Address.create({ ...data, userId, isDefault: makeDefault });
};

const update = async (userId, id, data) => {
  const address = await db.Address.findOne({ where: { id, userId } });
  if (!address) throw ApiError.notFound("Address not found");

  if (data.isDefault === true) {
    await db.Address.update({ isDefault: false }, { where: { userId } });
  }
  await address.update(data);
  return address;
};

const remove = async (userId, id) => {
  const address = await db.Address.findOne({ where: { id, userId } });
  if (!address) throw ApiError.notFound("Address not found");
  const wasDefault = address.isDefault;
  await address.destroy();
  if (wasDefault) {
    const next = await db.Address.findOne({
      where: { userId },
      order: [["createdAt", "ASC"]],
    });
    if (next) await next.update({ isDefault: true });
  }
};

const getOwned = async (userId, id) => {
  const address = await db.Address.findOne({ where: { id, userId } });
  if (!address) throw ApiError.notFound("Address not found");
  return address;
};

const setDefault = async (userId, id) => {
  const address = await getOwned(userId, id);
  await db.Address.update({ isDefault: false }, { where: { userId } });
  await address.update({ isDefault: true });
  return address;
};

module.exports = { list, create, update, remove, getOwned, setDefault };