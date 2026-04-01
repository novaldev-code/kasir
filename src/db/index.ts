import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/lib/env";
import * as relations from "@/db/relations";
import * as schema from "@/db/schema";

const isProduction = env.NODE_ENV === "production";

const queryClient = postgres(env.DATABASE_URL, {
  prepare: false,
  max: isProduction ? 10 : 5,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(queryClient, { schema: { ...schema, ...relations } });

export type DbClient = typeof db;
