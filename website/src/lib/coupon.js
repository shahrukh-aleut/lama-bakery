import { rupees } from "./format";

/* "10% off up to ₹100 on orders above ₹500" */
export function couponText(c) {
  const percent = c.discountType === "PERCENTAGE";
  const parts = [percent ? `${Number(c.discountValue)}% off` : `${rupees(c.discountValue)} off`];
  if (percent && c.maximumDiscount != null) parts.push(`up to ${rupees(c.maximumDiscount)}`);
  if (Number(c.minimumOrderAmount) > 0) parts.push(`on orders of ${rupees(c.minimumOrderAmount)} or more`);
  return parts.join(" ");
}

export const shortDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
