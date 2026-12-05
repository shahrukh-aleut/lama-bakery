const { likeOp } = require("../utils/dialect");
const db = require("../models");
const ApiError = require("../utils/ApiError");
const { nextOrderNumber } = require("../utils/orderNumber");
const { round2 } = require("../utils/format");
const { env } = require("../config/env");
const { buildPagination } = require("../utils/pagination");
const emailService = require("./email.service");
const notificationService = require("./notification.service");
const couponService = require("./coupon.service");
const whatsappService = require("./whatsapp.service");
const background = require("../utils/background");
const razorpayConfig = require("../config/razorpay");

const TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY_FOR_DELIVERY", "CANCELLED"],
  READY_FOR_DELIVERY: ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

const round2Safe = (n) => round2(n);

// A customer can cancel only for a short while, before the shop starts on the order.
const CANCEL_MINUTES = 10;

const cancelSecondsLeft = (order, now = Date.now()) => {
  const paidOnline = order.paymentMethod === "RAZORPAY" && order.paymentStatus === "PAID";
  if (!["PENDING", "CONFIRMED"].includes(order.orderStatus) || paidOnline) return 0;
  const until = new Date(order.createdAt).getTime() + CANCEL_MINUTES * 60 * 1000;
  return Math.max(0, Math.ceil((until - now) / 1000));
};

// Sent as seconds, so a phone with a wrong clock still counts down correctly.
const withCancelTime = (order) => {
  order.setDataValue("cancelSecondsLeft", cancelSecondsLeft(order));
  return order;
};

const resolveItems = async (userId, data, transaction) => {
  let raw = [];
  let usedCart = false;
  let cartId = null;

  if (data.items && data.items.length) {
    raw = data.items;
  } else {
    const cart = await db.Cart.findOne({ where: { userId }, transaction });
    if (!cart) throw ApiError.badRequest("Your cart is empty");
    const items = await db.CartItem.findAll({
      where: { cartId: cart.id },
      transaction,
    });
    if (!items.length) throw ApiError.badRequest("Your cart is empty");
    usedCart = true;
    cartId = cart.id;
    raw = items.map((i) => ({
      productId: i.productId,
      productVariantId: i.productVariantId,
      quantity: i.quantity,
    }));
  }

  // One query for all products and one for all weights, however long the cart is.
  const key = (id) => String(id || "").toLowerCase();
  const byId = async (model, ids) => {
    const wanted = [...new Set(ids.filter(Boolean).map(key))];
    const rows = wanted.length ? await model.findAll({ where: { id: wanted }, transaction }) : [];
    return new Map(rows.map((row) => [key(row.id), row]));
  };
  const products = await byId(db.Product, raw.map((i) => i.productId));
  const variants = await byId(db.ProductVariant, raw.map((i) => i.productVariantId));

  const resolved = [];
  for (const item of raw) {
    const product = products.get(key(item.productId));
    if (!product) throw ApiError.notFound("A product in your cart no longer exists");
    if (!product.isActive) {
      throw ApiError.badRequest(`"${product.name}" is no longer available`);
    }

    let unitPrice;
    let weightGrams = null;
    let sku = null;

    if (product.category === "CAKES") {
      if (!item.productVariantId) {
        throw ApiError.badRequest(`Please select a weight for "${product.name}"`);
      }
      const variant = variants.get(key(item.productVariantId));
      if (!variant || !variant.isActive || variant.productId !== product.id) {
        throw ApiError.badRequest(`Selected weight for "${product.name}" is unavailable`);
      }
      unitPrice = Number(variant.price);
      weightGrams = variant.weightGrams;
      sku = variant.sku;
    } else {
      if (item.productVariantId) {
        throw ApiError.badRequest(`"${product.name}" does not have weight variants`);
      }
      unitPrice = Number(product.price);
    }

    const quantity = Math.max(1, Number(item.quantity) || 1);
    resolved.push({
      productId: product.id,
      productVariantId: product.category === "CAKES" ? item.productVariantId : null,
      productName: product.name,
      productSku: sku,
      category: product.category,
      weightGrams,
      quantity,
      unitPrice: round2Safe(unitPrice),
      subtotal: round2Safe(unitPrice * quantity),
    });
  }

  const subtotal = round2Safe(resolved.reduce((sum, i) => sum + i.subtotal, 0));
  return { resolved, subtotal, usedCart, cartId };
};

const computeCharges = ({ orderType, subtotal, discountAmount }) => {
  let deliveryCharge = 0;
  if (orderType === "DELIVERY") {
    const freeAbove = Number(env.FREE_DELIVERY_ABOVE) || 0;
    if (!(freeAbove > 0 && subtotal - discountAmount >= freeAbove)) {
      deliveryCharge = Number(env.DELIVERY_CHARGE) || 0;
    }
  }
  const taxAmount = round2Safe((subtotal * (Number(env.TAX_PERCENT) || 0)) / 100);
  const totalAmount = round2Safe(subtotal - discountAmount + deliveryCharge + taxAmount);
  return { deliveryCharge: round2Safe(deliveryCharge), taxAmount, totalAmount };
};

// Prices the current cart for checkout without creating anything.
const quoteOrder = async (userId, { orderType, couponCode }) => {
  const { subtotal } = await resolveItems(userId, {});
  let discountAmount = 0;
  if (couponCode) {
    ({ discountAmount } = await couponService.validateCoupon({ code: couponCode, subtotal, userId }));
  }
  return {
    subtotal,
    discountAmount,
    ...computeCharges({ orderType, subtotal, discountAmount }),
  };
};

const buildSummary = async (order, transaction) => {
  const items = await db.OrderItem.findAll({ where: { orderId: order.id }, transaction });
  const user = await db.User.findByPk(order.userId, { transaction });
  return {
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    orderType: order.orderType,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    discountAmount: order.discountAmount,
    deliveryCharge: order.deliveryCharge,
    customerName: user ? user.name : "Customer",
    customerEmail: user ? user.email : null,
    customerPhone: order.addressSnapshot?.phone || user?.phone || null,
    address: order.addressSnapshot,
    deliveryDate: order.deliveryDate,
    customerNote: order.customerNote,
    cancellationReason: order.cancellationReason,
    items: items.map((i) => ({
      productName: i.productName,
      weightGrams: i.weightGrams,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      subtotal: i.subtotal,
    })),
  };
};

const createOrder = async (userId, data) => {
  if (data.paymentMethod === "RAZORPAY" && !razorpayConfig.isConfigured) {
    throw ApiError.badRequest("Online payment is not available yet. Please choose cash.");
  }
  return db.sequelize.transaction(async (t) => {
    const { resolved, subtotal, usedCart, cartId } = await resolveItems(userId, data, t);

    let discountAmount = 0;
    let coupon = null;
    if (data.couponCode) {
      const result = await couponService.validateCoupon({
        code: data.couponCode,
        subtotal,
        userId,
      });
      coupon = result.coupon;
      discountAmount = result.discountAmount;
    }

    const { deliveryCharge, taxAmount, totalAmount } = computeCharges({
      orderType: data.orderType,
      subtotal,
      discountAmount,
    });

    let addressSnapshot = null;
    let pickupLocation = data.pickupLocation || null;
    if (data.orderType === "DELIVERY") {
      if (!data.addressId) throw ApiError.badRequest("Delivery address is required");
      const address = await db.Address.findOne({
        where: { id: data.addressId, userId },
        transaction: t,
      });
      if (!address) throw ApiError.badRequest("Delivery address not found");
      addressSnapshot = address.toJSON();
    }

    // taken last, so other orders wait as briefly as possible
    const orderNumber = await nextOrderNumber(db.sequelize, t);
    const order = await db.Order.create(
      {
        orderNumber,
        userId,
        orderType: data.orderType,
        addressId: data.orderType === "DELIVERY" ? data.addressId : null,
        addressSnapshot,
        orderStatus: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: data.paymentMethod,
        subtotal,
        discountAmount,
        deliveryCharge,
        taxAmount,
        totalAmount,
        couponId: coupon ? coupon.id : null,
        couponCode: coupon ? coupon.code : null,
        deliveryDate: data.deliveryDate || null,
        deliverySlot: data.deliverySlot || null,
        pickupLocation,
        customerNote: data.customerNote || null,
        whatsappOptIn: data.whatsappOptIn === true,
      },
      { transaction: t }
    );

    await db.OrderItem.bulkCreate(
      resolved.map((i) => ({ ...i, orderId: order.id })),
      { transaction: t }
    );

    await db.OrderStatusHistory.create(
      {
        orderId: order.id,
        previousStatus: null,
        newStatus: "PENDING",
        changedBy: userId,
        notes: "Order placed",
      },
      { transaction: t }
    );

    if (coupon) {
      await couponService.redeem({ couponId: coupon.id, userId, orderId: order.id }, t);
    }

    if (data.paymentMethod === "RAZORPAY") {
      await db.Payment.create(
        {
          orderId: order.id,
          userId,
          paymentGateway: "RAZORPAY",
          amount: totalAmount,
          currency: "INR",
          paymentStatus: "PENDING",
          paymentMethod: "RAZORPAY",
        },
        { transaction: t }
      );
    }

    if (usedCart && cartId) {
      await db.CartItem.destroy({ where: { cartId }, transaction: t });
    }

    return order;
  }).then(async (order) => {
    const summary = await buildSummary(order);
    background(
      notificationService.create({
        userId,
        title: "Order placed",
        message: `Your order ${order.orderNumber} has been placed.`,
        type: "ORDER",
        metadata: { orderId: order.id },
      })
    );
    // An online order is confirmed (and announced) only after it is paid.
    if (order.paymentMethod === "COD") {
      const email = await emailOf(order.userId);
      background(emailService.sendOrderConfirmation(email, summary));
      background(emailService.sendNewOrderAlert(summary));
      background(whatsappService.notifyOrder(order.id, "confirmation"));
    }
    return getOrderWithRelations(order.id);
  });
};

const emailOf = async (userId) => {
  const u = await db.User.findByPk(userId, { attributes: ["email"] });
  return u ? u.email : null;
};

const getOrderWithRelations = async (id) =>
  db.Order.findByPk(id, {
    include: [
      { model: db.OrderItem, as: "items" },
      { model: db.Address, as: "address" },
      { model: db.Payment, as: "payments" },
      {
        model: db.OrderStatusHistory,
        as: "statusHistory",
        separate: true,
        order: [["createdAt", "DESC"]],
      },
    ],
  });

const listUserOrders = async (userId, { page = 1, limit = 10, status } = {}) => {
  const where = { userId };
  if (status) where.orderStatus = status;
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Order.findAndCountAll({
    where,
    include: [{ model: db.OrderItem, as: "items" }],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows: rows.map(withCancelTime), pagination: buildPagination({ page, limit, total: count }) };
};

const getUserOrder = async (userId, id) => {
  const order = await db.Order.findOne({
    where: { id, userId },
    include: [
      { model: db.OrderItem, as: "items" },
      { model: db.Address, as: "address" },
      { model: db.Payment, as: "payments" },
    ],
  });
  if (!order) throw ApiError.notFound("Order not found");
  return withCancelTime(order);
};

const adminListOrders = async (query) => {
  const { status, paymentStatus, orderType, paymentMethod, search, page = 1, limit = 15 } = query;
  const where = {};
  if (status) where.orderStatus = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (orderType) where.orderType = orderType;
  if (paymentMethod) where.paymentMethod = paymentMethod;
  if (search) {
    const { Op } = require("sequelize");
    const like = { [likeOp]: `%${search}%` };
    const matches = await db.User.findAll({
      where: { [Op.or]: [{ name: like }, { email: like }, { phone: like }] },
      attributes: ["id"],
      limit: 200,
    });
    where[Op.or] = [{ orderNumber: like }, { userId: matches.map((u) => u.id) }];
  }
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Order.findAndCountAll({
    where,
    include: [
      { model: db.User, as: "user", attributes: ["id", "name", "email", "phone"] },
      { model: db.OrderItem, as: "items" },
    ],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
    distinct: true,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const adminGetOrder = async (id) => {
  const order = await getOrderWithRelations(id);
  if (!order) throw ApiError.notFound("Order not found");
  return order;
};

const assertCanMove = (order, status) => {
  if (order.orderStatus === status) {
    throw ApiError.badRequest(`Order is already ${status}`);
  }
  if (!(TRANSITIONS[order.orderStatus] || []).includes(status)) {
    throw ApiError.badRequest(`Cannot change status from ${order.orderStatus} to ${status}`);
  }
  const unpaidOnline = order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID";
  if (unpaidOnline && status !== "CANCELLED") {
    throw ApiError.badRequest("This online order has not been paid yet");
  }
};

const updateStatus = async (orderId, { status, notes }, admin) => {
  const current = await db.Order.findByPk(orderId);
  if (!current) throw ApiError.notFound("Order not found");
  assertCanMove(current, status);
  // Cancelling a paid online order returns the money first; if that fails the
  // order stays as it is.
  if (status === "CANCELLED" && current.paymentMethod === "RAZORPAY" && current.paymentStatus === "PAID") {
    await require("./payment.service").refundOrderPayment(current.id);
  }

  return db.sequelize.transaction(async (t) => {
    const order = await db.Order.findByPk(orderId, { transaction: t });
    if (!order) throw ApiError.notFound("Order not found");
    assertCanMove(order, status);

    const previous = order.orderStatus;
    order.orderStatus = status;
    if (status === "CANCELLED") {
      order.cancelledAt = new Date();
      if (notes) order.cancellationReason = notes;
    }
    // Cash is collected at handover, so a delivered COD order is a paid one.
    if (status === "DELIVERED" && order.paymentMethod === "COD") {
      order.paymentStatus = "PAID";
    }
    await order.save({ transaction: t });

    await db.OrderStatusHistory.create(
      {
        orderId: order.id,
        previousStatus: previous,
        newStatus: status,
        changedBy: admin.id,
        notes: notes || null,
      },
      { transaction: t }
    );

    await require("./adminActivity.service")
      .log({
        adminId: admin.id,
        action: "UPDATE_ORDER_STATUS",
        entityType: "Order",
        entityId: order.id,
        metadata: { from: previous, to: status },
        ip: admin.ip,
      })
      .catch(() => undefined);

    return order;
  }).then(async (order) => {
    const summary = await buildSummary(order);
    const email = await emailOf(order.userId);
    background(
      notificationService.create({
        userId: order.userId,
        title: `Order ${summary.orderNumber} updated`,
        message: `Your order status is now ${order.orderStatus}.`,
        type: "ORDER",
        metadata: { orderId: order.id },
      })
    );
    background(emailService.sendOrderStatusUpdate(email, summary));
    background(whatsappService.notifyOrder(order.id, "status"));
    return getOrderWithRelations(order.id);
  });
};

const cancelOrder = async (userId, orderId, { reason } = {}) => {
  return db.sequelize.transaction(async (t) => {
    const order = await db.Order.findOne({ where: { id: orderId, userId }, transaction: t });
    if (!order) throw ApiError.notFound("Order not found");
    if (["DELIVERED", "CANCELLED"].includes(order.orderStatus)) {
      throw ApiError.badRequest("This order cannot be cancelled");
    }
    if (order.paymentMethod === "RAZORPAY" && order.paymentStatus === "PAID") {
      throw ApiError.badRequest("This order is already paid. Please call the shop to cancel it.");
    }
    if (!["PENDING", "CONFIRMED"].includes(order.orderStatus)) {
      throw ApiError.badRequest("We have started on this order. Please call the shop to cancel it.");
    }
    if (!cancelSecondsLeft(order)) {
      throw ApiError.badRequest(
        `Orders can be cancelled only within ${CANCEL_MINUTES} minutes of placing them. Please call the shop.`
      );
    }
    const previous = order.orderStatus;
    order.orderStatus = "CANCELLED";
    order.cancelledAt = new Date();
    if (reason) order.cancellationReason = reason;
    await order.save({ transaction: t });

    await db.OrderStatusHistory.create(
      {
        orderId: order.id,
        previousStatus: previous,
        newStatus: "CANCELLED",
        changedBy: userId,
        notes: reason || "Cancelled by customer",
      },
      { transaction: t }
    );
    return order;
  }).then(async (order) => {
    const summary = await buildSummary(order);
    const email = await emailOf(order.userId);
    background(emailService.sendOrderStatusUpdate(email, summary));
    background(emailService.sendCancelAlert(summary));
    background(whatsappService.notifyOrder(order.id, "status"));
    return getOrderWithRelations(order.id);
  });
};

const getForPayment = async (orderId, userId) => {
  const where = { id: orderId };
  if (userId) where.userId = userId;
  const order = await db.Order.findOne({ where });
  return order;
};

module.exports = {
  TRANSITIONS,
  resolveItems,
  computeCharges,
  quoteOrder,
  createOrder,
  getOrderWithRelations,
  listUserOrders,
  getUserOrder,
  adminListOrders,
  adminGetOrder,
  updateStatus,
  cancelOrder,
  getForPayment,
  buildSummary,
};