/* What customers experience right now: [label, badge tone] */
export function couponState(c) {
  const now = Date.now();
  if (!c.isActive) return ["Off", "gray"];
  if (c.expiryDate && new Date(c.expiryDate) < now) return ["Expired", "red"];
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return ["Used up", "red"];
  if (c.startDate && new Date(c.startDate) > now) return ["Starts later", "amber"];
  return ["Live", "green"];
}
