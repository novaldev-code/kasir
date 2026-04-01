import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";
import { authAccounts, authSessions, authVerifications, users } from "@/db/schema";
import { env } from "@/lib/env";

export const auth = betterAuth({
  appName: "VerShop",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      users,
      session: authSessions,
      account: authAccounts,
      verification: authVerifications,
    },
  }),
  telemetry: {
    enabled: false,
  },
  rateLimit: {
    enabled: true,
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  session: {
    expiresIn: 60 * 60 * 12,
    updateAge: 60 * 30,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "user",
      },
    },
  },
  advanced: {
    database: {
      generateId: ({ model }) => {
        if (model === "user") {
          return false;
        }

        return crypto.randomUUID();
      },
    },
  },
});
