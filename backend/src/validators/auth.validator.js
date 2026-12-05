const { z } = require("zod");

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]{}_\-]).{8,64}$/;

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must be at most 64 characters")
  .regex(passwordRegex, "Password must contain upper, lower, number and special character");

const email = z.string().trim().toLowerCase().email("Invalid email address").max(255);

// Customer (passwordless)
const requestOtpSchema = z.object({ email });

const verifyOtpSchema = z.object({
  email,
  otp: z.string().trim().regex(/^[0-9]{6}$/, "OTP must be 6 digits"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(150).optional(),
});

const googleSchema = z.object({
  idToken: z.string().min(10, "Google idToken is required"),
});

// Admin (password)
const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

const forgotPasswordSchema = z.object({ email });

const resetPasswordSchema = z.object({
  token: z.string().min(10, "Reset token is required"),
  password,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: password,
});

module.exports = {
  password,
  requestOtpSchema,
  verifyOtpSchema,
  googleSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
};
