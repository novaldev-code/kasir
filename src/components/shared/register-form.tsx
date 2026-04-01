"use client";

import type { Route } from "next";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/shared/toaster-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { registerAction } from "@/server/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isPending, startTransition] = useTransition();

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Buat akun user</CardTitle>
        <CardDescription>
          Registrasi ini membuat akun dengan role `user` untuk akses kasir dan transaksi operasional.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            startTransition(async () => {
              const prepared = await registerAction(form);

              if (!prepared.success) {
                toast({
                  title: "Registrasi gagal",
                  description: prepared.error,
                  variant: "error",
                });
                return;
              }

              const result = await authClient.signUp.email({
                name: form.name,
                email: form.email,
                password: form.password,
              });

              if (result.error) {
                toast({
                  title: "Registrasi gagal",
                  description: result.error.message ?? "Akun tidak dapat dibuat.",
                  variant: "error",
                });
                return;
              }

              toast({
                title: "Registrasi berhasil",
                description: prepared.message,
              });
              router.replace((prepared.redirectTo ?? "/login") as Route);
              router.refresh();
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Nama lengkap</Label>
            <Input
              autoComplete="name"
              id="name"
              maxLength={80}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              required
              value={form.name}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              autoComplete="email"
              id="email"
              maxLength={120}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  email: event.target.value.trimStart(),
                }))
              }
              required
              type="email"
              value={form.email}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                autoComplete="new-password"
                id="password"
                minLength={8}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                required
                type="password"
                value={form.password}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Konfirmasi password</Label>
              <Input
                autoComplete="new-password"
                id="confirmPassword"
                minLength={8}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    confirmPassword: event.target.value,
                  }))
                }
                required
                type="password"
                value={form.confirmPassword}
              />
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4 text-sm leading-6 text-muted-foreground">
            Setelah registrasi selesai, Anda akan diarahkan ke halaman login untuk masuk ke sistem.
          </div>

          <Button className="w-full" disabled={isPending} type="submit">
            {isPending ? "Mendaftarkan..." : "Daftar sekarang"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link className="font-semibold text-primary hover:text-secondary" href="/login">
              Kembali ke login
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
