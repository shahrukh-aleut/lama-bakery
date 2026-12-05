const { signToken, verifyToken } = require("../config/jwt");

const generateToken = (user) =>
  signToken({ userId: user.id, role: user.role });

const verifyAuthToken = (token) => verifyToken(token);

module.exports = { generateToken, verifyAuthToken };