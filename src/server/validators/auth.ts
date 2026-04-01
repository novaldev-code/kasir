import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter")
  .refine((value) => /[a-zA-Z]/.test(value) && /\d/.test(value), {
    message: "Password harus mengandung huruf dan angka",
  });

const emailSchema = z
  .string()
  .trim()
  .email("Email tidak valid")
  .max(120, "Email terlalu panjang")
  .transform((value) => value.toLowerCase());

const nameSchema = z
  .string()
  .trim()
  .min(2, "Nama minimal 2 karakter")
  .max(80, "Nama maksimal 80 karakter")
  .regex(/^[\p{L}\p{N}\s'.-]+$/u, "Nama mengandung karakter tidak valid");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(8, "Konfirmasi password minimal 8 karakter").max(72, "Konfirmasi password maksimal 72 karakter"),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
