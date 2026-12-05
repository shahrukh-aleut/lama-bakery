// Changes the admin password to ADMIN_PASSWORD from .env.
//   npm run admin:password
require("../src/config/env");
const db = require("../src/models");
const { hashPassword } = require("../src/utils/password");

const run = async () => {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  const admin = await db.User.unscoped().findOne({ where: { email, role: "ADMIN" } });
  if (!admin) throw new Error("No admin account found for ADMIN_EMAIL");
  admin.passwordHash = await hashPassword(password);
  admin.failedLoginAttempts = 0;
  admin.lockedUntil = null;
  await admin.save();
  console.log("Admin password updated");
};

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => db.sequelize.close());
