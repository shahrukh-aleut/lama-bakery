module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  clearMocks: true,
  verbose: true,
  // password hashing and photo imports take several seconds on a busy computer
  testTimeout: 30000,
};