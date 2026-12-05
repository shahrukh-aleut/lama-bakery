const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(150), allowNull: false },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      phone: { type: DataTypes.STRING(20) },
      passwordHash: { type: DataTypes.TEXT, field: "password_hash" },
      googleId: { type: DataTypes.STRING(255), field: "google_id", unique: true },
      profileImage: { type: DataTypes.TEXT, field: "profile_image" },
      role: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "CUSTOMER",
        validate: { isIn: [["ADMIN", "CUSTOMER"]] },
      },
      emailVerified: {
        type: DataTypes.BOOLEAN,
        field: "email_verified",
        defaultValue: false,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "ACTIVE",
        validate: { isIn: [["ACTIVE", "INACTIVE", "BLOCKED"]] },
      },
      resetPasswordToken: {
        type: DataTypes.STRING(255),
        field: "reset_password_token",
      },
      resetPasswordExpires: {
        type: DataTypes.DATE,
        field: "reset_password_expires",
      },
      failedLoginAttempts: {
        type: DataTypes.INTEGER,
        field: "failed_login_attempts",
        defaultValue: 0,
      },
      lockedUntil: { type: DataTypes.DATE, field: "locked_until" },
      lastLoginAt: { type: DataTypes.DATE, field: "last_login_at" },
    },
    {
      tableName: "users",
      defaultScope: {
        attributes: { exclude: ["passwordHash", "resetPasswordToken", "resetPasswordExpires"] },
      },
      validate: {
        passwordOnlyForAdmin() {
          if (this.passwordHash && this.role !== "ADMIN") {
            throw new Error("Only admin accounts can have a password");
          }
        },
      },
    }
  );

  return User;
};