const slugifyLib = require("slugify");
const { Op } = require("sequelize");

const slugify = (value, fallback = "product") => {
  const base = slugifyLib(String(value || ""), {
    lower: true,
    strict: true,
    trim: true,
  });
  return base || fallback;
};

const uniqueSlug = async (value, Product, excludeId = null) => {
  const base = slugify(value);
  let candidate = base;
  let counter = 1;
  for (;;) {
    const where = { slug: candidate };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    // eslint-disable-next-line no-await-in-loop
    const exists = await Product.findOne({ where });
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
};

module.exports = { slugify, uniqueSlug };