/**
 * Order messages on WhatsApp through Meta's official Cloud API.
 * Stays switched off until WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID
 * are set in .env. A message that fails never blocks an order.
 */
const db = require("../models");
const logger = require("../utils/logger");

const DEFAULT_API_URL = "https://graph.facebook.com/v27.0";

const STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Being prepared",
  READY_FOR_DELIVERY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// Read on use, so the settings live only in the environment.
const settings = () => ({
  apiUrl: (process.env.WHATSAPP_CLOUD_API_URL || DEFAULT_API_URL).replace(/\/+$/, ""),
  token: process.env.WHATSAPP_ACCESS_TOKEN || "",
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  orderTemplate: process.env.WHATSAPP_ORDER_TEMPLATE || "order_confirmation",
  // Status messages are sent only when a template for them is named.
  statusTemplate: process.env.WHATSAPP_STATUS_TEMPLATE || "",
  language: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en",
});

const isConfigured = () => {
  const { token, phoneNumberId } = settings();
  return Boolean(token && phoneNumberId);
};

// Returns the number with country code (India assumed for 10 digits), or null.
const normalizePhone = (phone) => {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
};

// Sends an approved template; `values` fill {{1}}, {{2}}, ... in order.
const sendTemplate = async (to, template, values) => {
  const { apiUrl, token, phoneNumberId, language } = settings();
  const response = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "template",
      template: {
        name: template,
        language: { code: language },
        components: [
          { type: "body", parameters: values.map((v) => ({ type: "text", text: String(v) })) },
        ],
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error?.message || `WhatsApp API returned ${response.status}`);
  }
  return body?.messages?.[0]?.id;
};

// kind: "confirmation" (order accepted) or "status" (progress update)
const notifyOrder = async (orderId, kind) => {
  try {
    if (!isConfigured()) return;
    const { orderTemplate, statusTemplate } = settings();
    const template = kind === "status" ? statusTemplate : orderTemplate;
    if (!template) return;

    const order = await db.Order.findByPk(orderId);
    if (!order || !order.whatsappOptIn) return; // the customer did not ask for messages
    const user = await db.User.findByPk(order.userId, { attributes: ["name", "phone"] });
    const to = normalizePhone(order.addressSnapshot?.phone || user?.phone);
    if (!to) {
      logger.warn(`WhatsApp skipped for ${order.orderNumber}: no usable phone number`);
      return;
    }
    const name = order.addressSnapshot?.fullName || user?.name || "Customer";
    const last =
      kind === "status"
        ? STATUS_LABELS[order.orderStatus] || order.orderStatus
        : Number(order.totalAmount).toFixed(2);

    await sendTemplate(to, template, [name, order.orderNumber, last]);
    logger.info(`WhatsApp ${kind} sent for ${order.orderNumber}`);
  } catch (err) {
    logger.warn(`WhatsApp ${kind} failed: ${err.message}`);
  }
};

module.exports = { isConfigured, normalizePhone, sendTemplate, notifyOrder };
