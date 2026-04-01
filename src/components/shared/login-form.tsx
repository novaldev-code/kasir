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
import { loginAction } from "@/server/actions/auth";

export function LoginForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Masuk ke dashboard POS</CardTitle>
        <CardDescription>
          Admin mengelola katalog dan analitik, sedangkan user fokus ke operasional kasir harian.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            startTransition(async () => {
              const prepared = await loginAction({ email, password });

              if (!prepared.success) {
                toast({
                  title: "Login gagal",
                  description: prepared.error,
                  variant: "error",
                });
                return;
              }

              const result = await authClient.signIn.email({
                email,
                password,
              });

              if (result.error) {
                toast({
                  title: "Login gagal",
                  description: result.error.message ?? "Email atau password salah.",
                  variant: "error",
                });
                return;
              }


              toast({
                title: "Login berhasil",
                description: "Mengarahkan ke workspace Anda.",
              });
              router.replace((prepared.redirectTo ?? "/dashboard") as Route);
              router.refresh();
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              autoComplete="email"
              id="email"
              maxLength={120}
              onChange={(event) => setEmail(event.target.value.trimStart())}
              placeholder="Masukkan email"
              required
              type="email"
              value={email}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              autoComplete="current-password"
              id="password"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              required
              type="password"
              value={password}
            />
          </div>

          <div className="rounded-1.5rem border border-border/70 bg-card/70 p-4 text-sm leading-6 text-muted-foreground">
            Belum punya akun user? Registrasi dulu, lalu login untuk mulai memakai modul kasir.
          </div>

          <Button className="w-full" disabled={isPending} type="submit">
            {isPending ? "Memproses..." : "Masuk ke sistem"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link className="font-semibold text-primary hover:text-secondary" href="/register">
              Buat akun user
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
