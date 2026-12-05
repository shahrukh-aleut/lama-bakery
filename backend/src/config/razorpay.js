const crypto = require("crypto");
const logger = require("../utils/logger");

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

const isConfigured = Boolean(keyId && keySecret);

let instance = null;
if (isConfigured) {
  // loaded only when payments are switched on, so the server starts faster
  const Razorpay = require("razorpay");
  instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
} else {
  logger.warn("Razorpay is not configured; online payments are disabled.");
}

const verifyPaymentSignature = ({ orderId, paymentId, signature }) => {
  if (!keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const given = Buffer.from(String(signature || ""));
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && crypto.timingSafeEqual(wanted, given);
};

const verifyWebhookSignature = ({ rawBody, signature }) => {
  if (!webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature || "")
    );
  } catch {
    return false;
  }
};

module.exports = {
  razorpay: instance,
  isConfigured,
  verifyPaymentSignature,
  verifyWebhookSignature,
};