import { z } from "zod";

function emptyToUndefined(value: unknown) {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),
  SESSION_PASSWORD: z.string().min(32, "SESSION_PASSWORD minimal 32 karakter"),
  BETTER_AUTH_SECRET: z.preprocess(emptyToUndefined, z.string().min(32).optional()),
  BETTER_AUTH_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  MIDTRANS_SERVER_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  MIDTRANS_IS_PRODUCTION: z.preprocess(
    (value) => {
      if (typeof value === "boolean") {
        return value;
      }

      if (typeof value === "string") {
        return value.toLowerCase() === "true";
      }

      return false;
    },
    z.boolean(),
  ),
  ADMIN_EMAIL: z.string().email().default("admin@yaelah.local"),
  ADMIN_PASSWORD: z.string().min(8).default("admin12345"),
  ADMIN_NAME: z.string().min(1).default("Admin VerShop"),
});

const parsed = rawEnvSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  SESSION_PASSWORD: process.env.SESSION_PASSWORD,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  MIDTRANS_SERVER_KEY: process.env.MIDTRANS_SERVER_KEY,
  MIDTRANS_IS_PRODUCTION: process.env.MIDTRANS_IS_PRODUCTION,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  ADMIN_NAME: process.env.ADMIN_NAME,
});

if (!parsed.success) {
  console.error(
    "Environment variables tidak valid",
    parsed.error.flatten().fieldErrors,
  );
  throw new Error("Konfigurasi environment tidak valid.");
}

const betterAuthSecret = parsed.data.BETTER_AUTH_SECRET ?? parsed.data.SESSION_PASSWORD;
const betterAuthUrl = parsed.data.BETTER_AUTH_URL ?? "http://localhost:3000";

export const env = {
  ...parsed.data,
  BETTER_AUTH_SECRET: betterAuthSecret,
  BETTER_AUTH_URL: betterAuthUrl,
};