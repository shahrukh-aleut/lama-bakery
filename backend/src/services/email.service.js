const logger = require("../utils/logger");
const { formatWeightLabel } = require("../utils/format");

// Amounts always show two decimals, whichever way the database returned them.
const rupees = (value) => Number(value).toFixed(2);

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
  SMTP_PASSWORD,
  MAIL_FROM,
} = process.env;

const isConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASSWORD);

let transporter = null;
const getTransporter = () => {
  if (!transporter && isConfigured) {
    transporter = require("nodemailer").createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: SMTP_SECURE === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    });
  }
  return transporter;
};

const from = MAIL_FROM || "Lama Bakery <no-reply@lamabakery.com>";
// The shop's own inbox: new orders arrive here, and customers' replies too.
const shopEmail =
  process.env.SHOP_EMAIL || (MAIL_FROM || "").match(/[^\s<>"]+@[^\s<>"]+/)?.[0] || SMTP_USER;

const sendMail = async ({ to, subject, html, text, replyTo = shopEmail }) => {
  if (!getTransporter()) {
    logger.warn(`Email not sent (SMTP not configured): "${subject}" to ${to}`);
    return { skipped: true };
  }
  return transporter.sendMail({ from, to, subject, html, text, replyTo });
};

const wrap = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
    <h2 style="color:#5b3a29">${title}</h2>
    ${body}
    <hr style="border:none;border-top:1px solid #eee;margin:24px 0" />
    <p style="font-size:12px;color:#999">Lama Bakery</p>
  </div>`;

const sendLoginOtp = (to, otp, ttlMinutes) =>
  sendMail({
    to,
    subject: "Your Lama Bakery login OTP",
    text: `Your Lama Bakery login OTP is ${otp}. It expires in ${ttlMinutes} minutes. Do not share it with anyone.`,
    html: wrap(
      "Your login OTP",
      `<p>Use this code to sign in to Lama Bakery:</p>
       <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#5b3a29">${otp}</p>
       <p>It expires in ${ttlMinutes} minutes. Do not share it with anyone.</p>
       <p>If you did not request this, ignore this email.</p>`
    ),
  });

const sendPasswordResetEmail = (to, token, resetUrl) => {
  const link =
    resetUrl ||
    `${process.env.ADMIN_URL || "http://localhost:5173"}/admin/reset-password?token=${token}`;
  return sendMail({
    to,
    subject: "Reset your Lama Bakery password",
    html: wrap(
      "Password reset requested",
      `<p>We received a request to reset your password.</p>
       <p><a href="${link}" style="display:inline-block;background:#5b3a29;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none">Reset Password</a></p>
       <p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`
    ),
  });
};

const orderStatusLabel = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_FOR_DELIVERY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// Anything a customer typed is shown as text, never as part of the email's HTML.
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const buildOrderTable = (items = []) => `
  <table style="width:100%;border-collapse:collapse;margin:16px 0">
    <thead>
      <tr style="background:#f6efe9">
        <th style="text-align:left;padding:8px">Item</th>
        <th style="text-align:center;padding:8px">Qty</th>
        <th style="text-align:right;padding:8px">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${items
        .map(
          (it) => `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(it.productName)}${
            it.weightGrams ? ` (${formatWeightLabel(it.weightGrams)})` : ""
          }</td>
            <td style="text-align:center;padding:8px;border-bottom:1px solid #eee">${it.quantity}</td>
            <td style="text-align:right;padding:8px;border-bottom:1px solid #eee">₹${rupees(it.subtotal)}</td>
          </tr>`
        )
        .join("")}
    </tbody>
  </table>`;

const isPickup = (order) => order.orderType === "PICKUP";

const paymentLabel = (order) => {
  if (order.paymentMethod !== "COD") return "Online";
  return isPickup(order) ? "Cash at pickup (COD)" : "Cash on Delivery (COD)";
};

// Label and value rows; empty values are left out.
const detailTable = (rows) =>
  `<table style="margin:12px 0">${rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 8px;color:#777;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:4px 8px;font-weight:bold">${escapeHtml(value)}</td></tr>`
    )
    .join("")}</table>`;

const orderRows = (order) => [
  ["Order Number", order.orderNumber],
  ["Order Status", orderStatusLabel[order.orderStatus] || order.orderStatus],
  ["Payment", paymentLabel(order)],
  ["Order Type", isPickup(order) ? "Pickup from shop" : "Home delivery"],
  [isPickup(order) ? "Pickup date" : "Delivery date", order.deliveryDate],
  ["Total Amount", `₹${rupees(order.totalAmount)}`],
];

/* ------------------------------ To the customer ------------------------------ */

const sendOrderEmail = ({ to, subject, message, order }) =>
  sendMail({
    to,
    subject,
    html: wrap(
      escapeHtml(subject),
      `<p>Hi ${escapeHtml(order.customerName || "Customer")},</p>
       <p>${message}</p>
       ${detailTable(orderRows(order))}
       ${buildOrderTable(order.items)}
       <p>Thank you for shopping with Lama Bakery!</p>`
    ),
  });

const sendOrderConfirmation = (to, order) =>
  sendOrderEmail({
    to,
    subject: `Order placed - ${order.orderNumber}`,
    message: `Thank you! We have received your order. We will email you again when it is ${
      isPickup(order) ? "picked up" : "delivered"
    }.`,
    order,
  });

// [subject, message] for each step of an order
const statusText = (order) => {
  const number = order.orderNumber;
  const texts = {
    CONFIRMED: [`Order ${number} confirmed`, "Your order is confirmed."],
    PROCESSING: [`Order ${number} is being prepared`, "We are preparing your order."],
    READY_FOR_DELIVERY: [
      `Order ${number} is ready`,
      isPickup(order) ? "Your order is ready. You can collect it from the shop." : "Your order is ready.",
    ],
    OUT_FOR_DELIVERY: [`Order ${number} is out for delivery`, "Your order is on its way."],
    DELIVERED: isPickup(order)
      ? [`Your order ${number} has been picked up`, "You have collected your order. We hope you enjoy it!"]
      : [`Your order ${number} has been delivered`, "Your order has been delivered. We hope you enjoy it!"],
    CANCELLED: [`Your order ${number} has been cancelled`, "Your order has been cancelled."],
  };
  return texts[order.orderStatus] || [`Order ${number} updated`, "Your order has been updated."];
};

const sendOrderStatusUpdate = (to, order) => {
  const [subject, message] = statusText(order);
  return sendOrderEmail({ to, subject, message, order });
};

const sendPaymentConfirmation = (to, order) =>
  sendOrderEmail({
    to,
    subject: `Payment received - ${order.orderNumber}`,
    message: "We have received your payment and your order.",
    order,
  });

/* -------------------------------- To the shop -------------------------------- */

const addressLine = (a) =>
  a ? [a.addressLine, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ") : "";

const sendShopEmail = ({ subject, message, order }) => {
  const adminLink = process.env.ADMIN_URL
    ? `<p><a href="${process.env.ADMIN_URL}/admin/orders?search=${encodeURIComponent(order.orderNumber)}">Open this order in the admin panel</a></p>`
    : "";
  return sendMail({
    to: shopEmail,
    // "Reply" in the shop's inbox writes to the customer
    replyTo: order.customerEmail || undefined,
    subject,
    html: wrap(
      escapeHtml(subject),
      `<p>${message}</p>
       ${detailTable([
         ["Order Number", order.orderNumber],
         ["Name", order.address?.fullName || order.customerName],
         ["Phone", order.customerPhone],
         ["Email", order.customerEmail],
         ["Address", isPickup(order) ? "Pickup from shop" : addressLine(order.address)],
         ["Order Type", isPickup(order) ? "Pickup from shop" : "Home delivery"],
         [isPickup(order) ? "Pickup date" : "Delivery date", order.deliveryDate || "Not chosen"],
         ["Payment", paymentLabel(order)],
       ])}
       ${buildOrderTable(order.items)}
       ${detailTable([
         ["Total Amount", `₹${rupees(order.totalAmount)}`],
         ["Note", order.customerNote],
         ["Cancel reason", order.cancellationReason],
       ])}
       ${adminLink}`
    ),
  });
};

const sendNewOrderAlert = (order) =>
  sendShopEmail({
    subject: `New order ${order.orderNumber} - ₹${rupees(order.totalAmount)}`,
    message: "A new order has arrived.",
    order,
  });

const sendCancelAlert = (order) =>
  sendShopEmail({
    subject: `Order ${order.orderNumber} cancelled by the customer`,
    message: "The customer has cancelled this order.",
    order,
  });

module.exports = {
  isConfigured,
  shopEmail,
  sendMail,
  sendLoginOtp,
  sendPasswordResetEmail,
  sendOrderConfirmation,
  sendOrderStatusUpdate,
  sendPaymentConfirmation,
  sendNewOrderAlert,
  sendCancelAlert,
  orderStatusLabel,
};
