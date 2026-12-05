const db = require("../models");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const {
  razorpay,
  isConfigured,
  verifyPaymentSignature,
  verifyWebhookSignature,
} = require("../config/razorpay");
const { buildPagination } = require("../utils/pagination");
const { Op } = require("sequelize");
const emailService = require("./email.service");
const notificationService = require("./notification.service");
const whatsappService = require("./whatsapp.service");
const background = require("../utils/background");

const toPaise = (rupees) => Math.round(Number(rupees) * 100);

// Sends the full amount of a paid order back through Razorpay. Throws if it
// cannot, so callers never mark an order refunded when no money moved.
const refundOrderPayment = async (orderId) => {
  const payment = await db.Payment.findOne({ where: { orderId, paymentStatus: "PAID" } });
  if (!payment || !razorpay || !payment.gatewayPaymentId) {
    throw ApiError.badRequest("Refund cannot be processed automatically. Use the Razorpay dashboard.");
  }
  let refund;
  try {
    refund = await razorpay.payments.refund(payment.gatewayPaymentId, {
      amount: toPaise(payment.amount),
    });
  } catch (err) {
    const reason = err.error?.description || err.message;
    logger.error(`Refund failed for order ${orderId}: ${reason}`);
    throw ApiError.badRequest(`Refund failed: ${reason}`);
  }
  await payment.update({ paymentStatus: "REFUNDED" });
  await db.Order.update({ paymentStatus: "REFUNDED" }, { where: { id: orderId } });
  return { payment, refund };
};

// Records a successful payment exactly once, whether the browser or the
// Razorpay webhook reports it first. Returns false if it was already recorded.
const confirmPayment = async (payment, { gatewayPaymentId, signature }) => {
  const order = await db.sequelize.transaction(async (t) => {
    const [claimed] = await db.Payment.update(
      {
        paymentStatus: "PAID",
        paidAt: new Date(),
        failureReason: null,
        gatewayPaymentId: gatewayPaymentId || payment.gatewayPaymentId,
        ...(signature ? { gatewaySignature: signature } : {}),
      },
      { where: { id: payment.id, paymentStatus: { [Op.notIn]: ["PAID", "REFUNDED"] } }, transaction: t }
    );
    if (!claimed) return null;

    const found = await db.Order.findByPk(payment.orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!found) throw ApiError.notFound("Order not found");
    found.paymentStatus = "PAID";
    if (found.orderStatus === "PENDING") {
      found.orderStatus = "CONFIRMED";
      await db.OrderStatusHistory.create(
        {
          orderId: found.id,
          previousStatus: "PENDING",
          newStatus: "CONFIRMED",
          changedBy: found.userId,
          notes: "Payment successful",
        },
        { transaction: t }
      );
    }
    await found.save({ transaction: t });
    return found;
  });
  if (!order) return false;

  if (order.orderStatus === "CANCELLED") {
    // Paid after the order was cancelled: send the money straight back.
    await refundOrderPayment(order.id).catch(() => undefined);
    return true;
  }

  background(
    notificationService.create({
      userId: order.userId,
      title: "Payment successful",
      message: `Payment received for order ${order.orderNumber}.`,
      type: "PAYMENT",
      metadata: { orderId: order.id },
    })
  );
  background(whatsappService.notifyOrder(order.id, "confirmation"));
  // The email must never undo a payment that has already been recorded.
  background(
    emailOf(order.userId).then(async (email) => {
      const summary = await buildSummary(order);
      return Promise.all([
        emailService.sendPaymentConfirmation(email, summary),
        emailService.sendNewOrderAlert(summary),
      ]);
    })
  );
  return true;
};

const createRazorpayOrder = async (userId, { orderId }) => {
  if (!isConfigured) {
    throw ApiError.badRequest("Online payment is not configured. Please use COD.");
  }
  const order = await db.Order.findOne({ where: { id: orderId, userId } });
  if (!order) throw ApiError.notFound("Order not found");
  if (order.paymentMethod !== "RAZORPAY") {
    throw ApiError.badRequest("This order is not an online payment order");
  }
  if (order.orderStatus === "CANCELLED") {
    throw ApiError.badRequest("This order has been cancelled");
  }
  const payment = await db.Payment.findOne({
    where: { orderId: order.id, paymentGateway: "RAZORPAY" },
  });
  if (["PAID", "REFUNDED"].includes(order.paymentStatus)) {
    throw ApiError.conflict("This order has already been paid");
  }

  // A retry reuses the same Razorpay order, so an earlier attempt is not lost.
  let gatewayOrderId = payment?.gatewayOrderId;
  if (!gatewayOrderId) {
    const created = await razorpay.orders.create({
      amount: toPaise(order.totalAmount),
      currency: "INR",
      receipt: order.orderNumber,
      notes: { orderId: order.id, orderNumber: order.orderNumber },
    });
    gatewayOrderId = created.id;
    if (payment) {
      await payment.update({ gatewayOrderId });
    } else {
      await db.Payment.create({
        orderId: order.id,
        userId,
        paymentGateway: "RAZORPAY",
        gatewayOrderId,
        amount: order.totalAmount,
        currency: "INR",
        paymentStatus: "PENDING",
        paymentMethod: "RAZORPAY",
      });
    }
  }

  return {
    razorpayOrderId: gatewayOrderId,
    amount: toPaise(order.totalAmount),
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID,
    orderNumber: order.orderNumber,
  };
};

const verifyPayment = async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  const payment = await db.Payment.findOne({
    where: { gatewayOrderId: razorpayOrderId, userId },
  });
  if (!payment) throw ApiError.notFound("Payment not found for this order");

  const valid = verifyPaymentSignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });
  if (!valid) {
    // A bad request must not overwrite a payment that already succeeded.
    await db.Payment.update(
      { paymentStatus: "FAILED", failureReason: "Signature verification failed" },
      { where: { id: payment.id, paymentStatus: "PENDING" } }
    );
    throw ApiError.badRequest("Payment verification failed");
  }

  const recorded = await confirmPayment(payment, {
    gatewayPaymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });
  return { alreadyProcessed: !recorded, payment: await payment.reload() };
};

const handleWebhook = async (rawBody, signature) => {
  const valid = verifyWebhookSignature({ rawBody, signature });
  if (!valid) throw ApiError.unauthorized("Invalid webhook signature");

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw ApiError.badRequest("Invalid webhook payload");
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const entity = event.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await db.Payment.findOne({ where: { gatewayOrderId: entity.order_id } });
      if (payment) await confirmPayment(payment, { gatewayPaymentId: entity.id });
    }
  }

  return { received: true };
};

const getCustomerPayment = async (userId, orderId) => {
  const order = await db.Order.findOne({ where: { id: orderId, userId } });
  if (!order) throw ApiError.notFound("Order not found");
  const payments = await db.Payment.findAll({ where: { orderId: order.id } });
  return { order, payments };
};

const adminListPayments = async ({ page = 1, limit = 15, status } = {}) => {
  const where = {};
  if (status) where.paymentStatus = status;
  const offset = (page - 1) * limit;
  const { rows, count } = await db.Payment.findAndCountAll({
    where,
    include: [{ model: db.Order, as: "order", attributes: ["id", "orderNumber"] }],
    order: [["createdAt", "DESC"]],
    offset,
    limit,
  });
  return { rows, pagination: buildPagination({ page, limit, total: count }) };
};

const refund = async (paymentId, admin) => {
  const payment = await db.Payment.findByPk(paymentId);
  if (!payment) throw ApiError.notFound("Payment not found");
  if (payment.paymentStatus !== "PAID") {
    throw ApiError.badRequest("Only paid payments can be refunded");
  }
  const result = await refundOrderPayment(payment.orderId);
  await require("./adminActivity.service")
    .log({
      adminId: admin.id,
      action: "REFUND_PAYMENT",
      entityType: "Payment",
      entityId: payment.id,
      metadata: { refundId: result.refund?.id },
      ip: admin.ip,
    })
    .catch(() => undefined);
  return result.payment;
};

const emailOf = async (userId) => {
  const u = await db.User.findByPk(userId, { attributes: ["email"] });
  return u ? u.email : null;
};

const buildSummary = async (order) => {
  const orderService = require("./order.service");
  return orderService.buildSummary(order);
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  handleWebhook,
  getCustomerPayment,
  adminListPayments,
  refund,
  refundOrderPayment,
  confirmPayment,
};
