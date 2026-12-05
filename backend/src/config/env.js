const { config } = require("dotenv");
config({ path: require("path").resolve(__dirname, "../../.env") });

const { z } = require("zod");

const boolish = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default("lama_bakery"),
  DB_USER: z.string().default("postgres"),
  DB_PASSWORD: z.string().default("postgres"),
  DB_DIALECT: z.string().default("postgres"),
  JWT_SECRET: z.string().min(10).default("dev_secret_change_me_please"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  JWT_ISSUER: z.string().default("lama-bakery"),
  JWT_AUDIENCE: z.string().default("lama-bakery-api"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().default(12),
  CLIENT_URL: z.string().default("http://localhost:5173"),
  ADMIN_URL: z.string().default("http://localhost:5173"),
  DELIVERY_CHARGE: z.coerce.number().default(49),
  FREE_DELIVERY_ABOVE: z.coerce.number().default(999),
  TAX_PERCENT: z.coerce.number().default(0),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error(
    "Invalid environment configuration:",
    parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}

// A guessable signing secret would let anyone create an admin login.
const secret = parsed.data.JWT_SECRET;
if (parsed.data.NODE_ENV === "production" && (secret.length < 32 || /change|dev_secret/i.test(secret))) {
  throw new Error("JWT_SECRET must be a random value of at least 32 characters in production");
}

// CLIENT_URL and ADMIN_URL may each list several addresses, separated by commas.
const origins = [parsed.data.CLIENT_URL, parsed.data.ADMIN_URL]
  .flatMap((value) => value.split(","))
  .map((value) => value.trim().replace(/\/+$/, ""))
  .filter(Boolean);
if (parsed.data.NODE_ENV !== "production") {
  origins.push("http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000");
}

module.exports = {
  env: parsed.data,
  isProd: parsed.data.NODE_ENV === "production",
  isTest: parsed.data.NODE_ENV === "test",
  isDev: parsed.data.NODE_ENV === "development",
  clientUrl: origins[0],
  corsOrigins: [...new Set(origins)],
};