import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users, type NewUser } from "@/db/schema";

export async function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export async function createUser(payload: NewUser) {
  const [user] = await db.insert(users).values(payload).returning();
  return user;
}

export async function updateUserRoleByEmail(email: string, role: "admin" | "user") {
  const [user] = await db
    .update(users)
    .set({ role })
    .where(eq(users.email, email))
    .returning();

  return user;
}
