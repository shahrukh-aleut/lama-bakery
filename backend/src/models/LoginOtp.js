const { DataTypes } = require("sequelize");

// One row per email. Only a keyed hash of the OTP is stored, never the code.
module.exports = (sequelize) =>
  sequelize.define(
    "LoginOtp",
    {
      email: { type: DataTypes.STRING(255), primaryKey: true },
      codeHash: { type: DataTypes.STRING(64), field: "code_hash" },
      expiresAt: { type: DataTypes.DATE, field: "expires_at", allowNull: false },
      attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      lastSentAt: { type: DataTypes.DATE, field: "last_sent_at", allowNull: false },
      sendCount: { type: DataTypes.INTEGER, field: "send_count", allowNull: false, defaultValue: 1 },
      windowStartedAt: { type: DataTypes.DATE, field: "window_started_at", allowNull: false },
    },
    { tableName: "login_otps" }
  );
