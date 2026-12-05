import { WHATSAPP_NUMBER } from "../data/content";
import { addressText } from "./address";
import { codLabel, rupees, weight } from "./format";

/* Opens a chat with the shop, with the message already typed */
export const whatsappLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/* What a customer sends to book a saved order. `user` covers pickup orders. */
export function orderMessage(order, user) {
  const pickup = order.orderType === "PICKUP";
  const address = order.addressSnapshot;
  const items = order.items.map(
    (i) => `- ${i.productName}${i.weightGrams ? ` (${weight(i.weightGrams)})` : ""} x ${i.quantity} = ${rupees(i.subtotal)}`
  );
  const payment = order.paymentMethod === "COD" ? codLabel(order.orderType) : "Online payment";

  return [
    "Hello Lama Bakery, I want to book this order.",
    "",
    `Order: ${order.orderNumber}`,
    `Name: ${address?.fullName || user?.name || ""}`,
    `Phone: ${address?.phone || user?.phone || ""}`,
    pickup || !address ? "Pickup from shop" : `Address: ${addressText(address)}`,
    order.deliveryDate ? `${pickup ? "Pickup" : "Delivery"} date: ${order.deliveryDate}` : null,
    "",
    "Items:",
    ...items,
    `Total: ${rupees(order.totalAmount)} (${payment})`,
    order.customerNote ? `Note: ${order.customerNote}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n");
}
