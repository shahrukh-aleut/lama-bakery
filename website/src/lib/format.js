const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const rupees = (value) => money.format(Number(value) || 0);

const GRAMS_PER_POUND = 453.592;

export const poundsToGrams = (pounds) => Math.round(Number(pounds) * GRAMS_PER_POUND);

/* Pounds for a stored weight: exact for whole and half pounds, else 2 decimals */
export function gramsToPounds(grams) {
  const half = Math.round((grams / GRAMS_PER_POUND) * 2) / 2;
  if (half > 0 && Math.abs(poundsToGrams(half) - grams) <= 1) return half;
  return Math.round((grams / GRAMS_PER_POUND) * 100) / 100;
}

/* "2 Pound" for pound weights; other weights (such as old orders) in g or kg */
export function weight(grams) {
  const pounds = gramsToPounds(grams);
  if (Math.abs(poundsToGrams(pounds) - grams) <= 1 && Number.isInteger(pounds * 2)) {
    return `${pounds} Pound`;
  }
  return grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`;
}

export const activeVariants = (product) =>
  (product.variants || [])
    .filter((v) => v.isActive)
    .sort((a, b) => a.weightGrams - b.weightGrams);

export const sortedImages = (product) =>
  [...(product.images || [])].sort((a, b) => a.displayOrder - b.displayOrder);

/* Cash is paid to the delivery person, or at the counter for a pickup */
export const codLabel = (orderType) =>
  orderType === "PICKUP" ? "Cash at pickup (COD)" : "Cash on Delivery (COD)";
