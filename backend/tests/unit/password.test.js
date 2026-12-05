const { hashPassword, comparePassword } = require("../../src/utils/password");

describe("password utils", () => {
  it("hashes and verifies a password", async () => {
    const hash = await hashPassword("StrongPass@123");
    expect(hash).not.toBe("StrongPass@123");
    expect(await comparePassword("StrongPass@123", hash)).toBe(true);
    expect(await comparePassword("wrong", hash)).toBe(false);
  });

  it("produces different hashes for the same password (salted)", async () => {
    const a = await hashPassword("SamePass@1");
    const b = await hashPassword("SamePass@1");
    expect(a).not.toBe(b);
  });
});