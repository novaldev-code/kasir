import { compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { authAccounts, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import { env } from "@/lib/env";
import {
  createUser,
  getUserByEmail,
  updateUserRoleByEmail,
} from "@/server/repositories/users-repository";
import type { LoginInput } from "@/server/validators/auth";
import type { SessionUser } from "@/types/auth";

function normalizeRole(role: unknown): SessionUser["role"] {
  return role === "admin" ? "admin" : "user";
}

function toSessionUser(session: {
  user: {
    id: string | number;
    name: string;
    email: string;
    role?: unknown;
  };
}) {
  const id = Number(session.user.id);

  if (!Number.isFinite(id)) {
    throw new Error("ID user pada sesi tidak valid");
  }

  return {
    id,
    name: session.user.name,
    email: session.user.email,
    role: normalizeRole(session.user.role),
  } satisfies SessionUser;
}

async function getCredentialAccountForUser(userId: number) {
  return db.query.authAccounts.findFirst({
    where: eq(authAccounts.userId, userId),
  });
}

async function createCredentialAccountForUser(userId: number, password: string) {
  const existingAccount = await getCredentialAccountForUser(userId);
  const now = new Date();
  const passwordHash = await hashPassword(password);

  if (existingAccount) {
    const [account] = await db
      .update(authAccounts)
      .set({
        accountId: String(userId),
        providerId: "credential",
        password: passwordHash,
        updatedAt: now,
      })
      .where(eq(authAccounts.id, existingAccount.id))
      .returning();

    return account;
  }

  const [account] = await db
    .insert(authAccounts)
    .values({
      id: crypto.randomUUID(),
      accountId: String(userId),
      providerId: "credential",
      userId,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return account;
}

export function getHomePathForRole(role: SessionUser["role"]) {
  return role === "admin" ? "/dashboard" : "/kasir";
}

export async function ensureAdminUser() {
  const existing = await getUserByEmail(env.ADMIN_EMAIL);

  if (!existing) {
    const user = await createUser({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      emailVerified: true,
      image: null,
      password: null,
      role: "admin",
    });

    await createCredentialAccountForUser(user.id, env.ADMIN_PASSWORD);
    return user;
  }

  if (existing.role !== "admin") {
    await updateUserRoleByEmail(env.ADMIN_EMAIL, "admin");
  }

  await createCredentialAccountForUser(existing.id, env.ADMIN_PASSWORD);

  return {
    ...existing,
    role: "admin" as const,
  };
}

export async function prepareLegacyCredentialSignIn(input: LoginInput) {
  const existingUser = await getUserByEmail(input.email);

  if (!existingUser) {
    return;
  }

  const existingAccount = await getCredentialAccountForUser(existingUser.id);
  if (existingAccount) {
    return;
  }

  if (!existingUser.password) {
    return;
  }

  const isLegacyPasswordValid = await compare(input.password, existingUser.password);

  if (!isLegacyPasswordValid) {
    return;
  }

  await createCredentialAccountForUser(existingUser.id, input.password);
}

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  return toSessionUser(session);
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdminUser() {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect(getHomePathForRole(user.role));
  }

  return user;
}
