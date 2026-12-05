const GRAMS_PER_POUND = 453.592;

const poundsToGrams = (pounds) => Math.round(Number(pounds) * GRAMS_PER_POUND);

// Whole and half pounds are shown as "Pound"; any other weight in grams or kg.
const formatWeightLabel = (grams) => {
  const g = Number(grams);
  if (!g) return "";
  const pounds = Math.round((g / GRAMS_PER_POUND) * 2) / 2;
  if (pounds > 0 && Math.abs(poundsToGrams(pounds) - g) <= 1) return `${pounds} Pound`;
  if (g >= 1000 && g % 1000 === 0) return `${g / 1000} kg`;
  return `${g} g`;
};

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

module.exports = { GRAMS_PER_POUND, poundsToGrams, formatWeightLabel, round2 };
