const jwt = require("jsonwebtoken");
const { env } = require("./env");

const signToken = (payload) =>
  jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

const verifyToken = (token) =>
  jwt.verify(token, env.JWT_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

module.exports = { signToken, verifyToken, jwtSecret: env.JWT_SECRET };