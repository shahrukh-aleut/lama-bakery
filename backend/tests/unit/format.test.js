const { poundsToGrams, formatWeightLabel, round2 } = require("../../src/utils/format");

describe("format utils", () => {
  it("shows cake weights in pounds", () => {
    expect([1, 2, 3].map(poundsToGrams)).toEqual([454, 907, 1361]);
    expect([454, 907, 1361].map(formatWeightLabel)).toEqual(["1 Pound", "2 Pound", "3 Pound"]);
    expect(formatWeightLabel(poundsToGrams(1.5))).toBe("1.5 Pound");
  });

  it("keeps weights that are not pounds in grams", () => {
    expect(formatWeightLabel(250)).toBe("250 g");
    expect(formatWeightLabel(500)).toBe("500 g");
    expect(formatWeightLabel(1000)).toBe("1 kg");
    expect(formatWeightLabel(750)).toBe("750 g");
  });

  it("rounds to two decimals", () => {
    expect(round2(10.005)).toBe(10.01);
    expect(round2(10)).toBe(10);
  });
});