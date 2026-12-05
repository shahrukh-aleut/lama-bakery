"use strict";

const crypto = require("crypto");
const { slugify } = require("../utils/slugify");

const cakes = [
  {
    name: "Chocolate Cake",
    description: "Rich chocolate sponge layered with chocolate ganache.",
    variants: [
      { weight_grams: 454, price: 449 },
      { weight_grams: 907, price: 799 },
      { weight_grams: 1361, price: 1149 },
    ],
  },
  {
    name: "Red Velvet Cake",
    description: "Classic red velvet with cream cheese frosting.",
    variants: [
      { weight_grams: 454, price: 499 },
      { weight_grams: 907, price: 899 },
      { weight_grams: 1361, price: 1299 },
    ],
  },
  {
    name: "Pineapple Cake",
    description: "Fresh pineapple cream cake.",
    variants: [
      { weight_grams: 454, price: 399 },
      { weight_grams: 907, price: 699 },
      { weight_grams: 1361, price: 999 },
    ],
  },
];

const accessories = [
  { name: "Birthday Candles", description: "Set of colourful birthday candles.", price: 99 },
  { name: "Number Candles", description: "Gold number candles.", price: 149 },
  { name: "Cake Topper", description: "Reusable cake topper.", price: 199 },
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    for (const cake of cakes) {
      const productId = crypto.randomUUID();
      await queryInterface.bulkInsert("products", [
        {
          id: productId,
          name: cake.name,
          slug: slugify(cake.name),
          description: cake.description,
          category: "CAKES",
          price: null,
          is_featured: true,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
      ]);

      await queryInterface.bulkInsert(
        "product_variants",
        cake.variants.map((v) => ({
          id: crypto.randomUUID(),
          product_id: productId,
          weight_grams: v.weight_grams,
          price: v.price,
          sku: `${slugify(cake.name).toUpperCase()}-${v.weight_grams}`,
          is_active: true,
          created_at: now,
          updated_at: now,
        }))
      );
    }

    await queryInterface.bulkInsert(
      "products",
      accessories.map((a) => ({
        id: crypto.randomUUID(),
        name: a.name,
        slug: slugify(a.name),
        description: a.description,
        category: "ACCESSORIES",
        price: a.price,
        is_featured: false,
        is_active: true,
        created_at: now,
        updated_at: now,
      }))
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("product_variants", null, {});
    await queryInterface.bulkDelete("products", { category: ["CAKES", "ACCESSORIES"] });
  },
};