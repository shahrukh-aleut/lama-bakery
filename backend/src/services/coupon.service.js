const { Op } = require("sequelize");
const { likeOp } = require("../utils/dialect");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const { round2 } = require("../utils/format");
const { buildPagination } = require("../utils/pagination");

const computeDiscount = (coupon, subtotal) => {
  let discount = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discount = (Number(subtotal) * Number(coupon.discountValue)) / 100;
    if (coupon.maximumDiscount != null) {
      discount = Math.min(discount, Number(coupon.maximumDiscount));
    }
  } else {
    discount = Number(coupon.discountValue);
  }
  discount = Math.min(discount, Number(subtotal));
  return round2(discount);
};

const validateCoupon = async ({ code, subtotal, userId }) => {
  const coupon = await db.Coupon.findOne({
    where: { code: String(code).trim().toUpperCase() },
  });
  if (!coupon) throw ApiError.notFound("Invalid coupon code");
  if (!coupon.isActive) throw ApiError.badRequest("This coupon is not active");

  const now = new Date();
  if (coupon.startDate && coupon.startDate > now) {
    throw ApiError.badRequest("This coupon is not active yet");
  }
  if (coupon.expiryDate && coupon.expiryDate < now) {
    throw ApiError.badRequest("This coupon has expired");
  }
  if (Number(subtotal) < Number(coupon.minimumOrderAmount)) {
    throw ApiError.badRequest(
      `Minimum order amount of ₹${coupon.minimumOrderAmount} required for this coupon`
    );
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw ApiError.badRequest("This coupon has reached its usage limit");
  }

  if (userId && coupon.perUserLimit != null) {
    const userUsage = await db.CouponUsage.count({
      where: { couponId: coupon.id, userId },
    });
    if (userUsage >= coupon.perUserLimit) {
      throw ApiError.badRequest("You have already used this coupon the maximum times");
    }
  }

  return {
    coupon,
    discountAmount: computeDiscount(coupon, subtotal),
  };
};

const redeem = async ({ couponId, userId, orderId }, transaction) => {
  const coupon = await db.Coupon.findByPk(couponId, { transaction });
  if (coupon) {
    await coupon.increment("usedCount", { transaction });
  }
  return db.CouponUsage.create({ couponId, userId, orderId }, { transaction });
};

// Coupons this customer can use right now (the order amount is checked later).
const listAvailable = async (userId) => {
  const now = new Date();
  const [coupons, usages] = await Promise.all([db.Coupon.findAll({
    where: {
      isActive: true,
      [Op.and]: [
        { [Op.or]: [{ startDate: null }, { startDate: { [Op.lte]: now } }] },
        { [Op.or]: [{ expiryDate: null }, { expiryDate: { [Op.gte]: now } }] },
      ],
    },
    order: [["createdAt", "DESC"]],
  }), db.CouponUsage.findAll({ where: { userId }, attributes: ["couponId"] })]);
  const usedBy = usages.reduce((count, u) => count.set(u.couponId, (count.get(u.couponId) || 0) + 1), new Map());

  return coupons
    .filter(
      (c) =>
        (c.usageLimit == null || c.usedCount < c.usageLimit) &&
        (c.perUserLimit == null || (usedBy.get(c.id) || 0) < c.perUserLimit)
    )
    .map(({ code, discountType, discountValue, minimumOrderAmount, maximumDiscount, expiryDate }) => ({
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      expiryDate,
    }));
};

// Rules that involve more than one field, checked on the final values.
const assertSensible = ({ discountType, discountValue, startDate, expiryDate }) => {
  if (discountType === "PERCENTAGE" && Number(discountValue) > 100) {
    throw ApiError.badRequest("Percentage discount cannot exceed 100");
  }
  if (startDate && expiryDate && new Date(expiryDate) <= new Date(startDate)) {
    throw ApiError.badRequest("The end date must be after the start date");
  }
};

const list = async ({ page = 1, limit = 15, search, isActive } = {}) => {
  const where = {};
  if (search) where.code = { [likeOp]: `%${String(search).toUpperCase()}%` };
  if (typeof isActive === "boolean") where.isActive = isActive;
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Coupon.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const create = async (data) => {
  const exists = await db.Coupon.findOne({ where: { code: data.code } });
  if (exists) throw ApiError.conflict("Coupon code already exists");
  assertSensible({ ...data, startDate: data.startDate || new Date() });
  return db.Coupon.create({
    ...data,
    code: data.code.toUpperCase(),
    startDate: data.startDate ? new Date(data.startDate) : new Date(),
    expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
  });
};

const update = async (id, data) => {
  const coupon = await db.Coupon.findByPk(id);
  if (!coupon) throw ApiError.notFound("Coupon not found");
  const payload = { ...data };
  if (data.startDate) payload.startDate = new Date(data.startDate);
  if (data.expiryDate) payload.expiryDate = new Date(data.expiryDate);
  assertSensible({ ...coupon.get(), ...payload });
  await coupon.update(payload);
  return coupon;
};

const remove = async (id) => {
  const coupon = await db.Coupon.findByPk(id);
  if (!coupon) throw ApiError.notFound("Coupon not found");
  await coupon.destroy();
};

module.exports = {
  computeDiscount,
  validateCoupon,
  redeem,
  listAvailable,
  list,
  create,
  update,
  remove,
};