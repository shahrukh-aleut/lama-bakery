const bcrypt = require("bcryptjs");
const { env } = require("../config/env");

const hashPassword = (plain) =>
  bcrypt.hash(plain, Number(env.BCRYPT_SALT_ROUNDS) || 12);

const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

module.exports = { hashPassword, comparePassword };