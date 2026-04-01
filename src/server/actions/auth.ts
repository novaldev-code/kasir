"use server";

import { getUserByEmail } from "@/server/repositories/users-repository";
import {
  ensureAdminUser,
  getHomePathForRole,
  prepareLegacyCredentialSignIn,
} from "@/server/services/auth-service";
import { assertRateLimit } from "@/server/lib/rate-limit";
import { loginSchema, registerSchema } from "@/server/validators/auth";

export async function loginAction(credentials: {
  email: string;
  password: string;
}) {
  const parsed = loginSchema.safeParse(credentials);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid",
    };
  }

  try {
    await assertRateLimit({
      key: "auth:login",
      max: 8,
      windowMs: 5 * 60 * 1000,
      segments: [parsed.data.email],
    });

    await ensureAdminUser();
    await prepareLegacyCredentialSignIn(parsed.data);

    const user = await getUserByEmail(parsed.data.email);

    return {
      success: true,
      redirectTo: getHomePathForRole(user?.role === "admin" ? "admin" : "user"),
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Tidak dapat memproses login",
    };
  }
}

export async function registerAction(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data registrasi tidak valid",
    };
  }

  try {
    await assertRateLimit({
      key: "auth:register",
      max: 5,
      windowMs: 15 * 60 * 1000,
      segments: [parsed.data.email],
    });

    await ensureAdminUser();

    return {
      success: true,
      redirectTo: "/login",
      message: "Registrasi berhasil. Silakan login menggunakan akun baru Anda.",
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Tidak dapat memproses registrasi",
    };
  }
}

export async function logoutAction() {
  return { success: true };
}
