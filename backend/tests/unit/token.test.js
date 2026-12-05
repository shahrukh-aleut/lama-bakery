const { generateToken, verifyAuthToken } = require("../../src/utils/generateToken");

describe("JWT token", () => {
  const user = { id: "b0a0a0a0-0000-4000-8000-000000000000", role: "CUSTOMER" };

  it("signs and verifies a token with userId and role", () => {
    const token = generateToken(user);
    const decoded = verifyAuthToken(token);
    expect(decoded.userId).toBe(user.id);
    expect(decoded.role).toBe("CUSTOMER");
    expect(decoded.iss).toBeDefined();
    expect(decoded.exp).toBeDefined();
  });

  it("rejects a tampered token", () => {
    const token = generateToken(user);
    expect(() => verifyAuthToken(`${token}x`)).toThrow();
  });
});