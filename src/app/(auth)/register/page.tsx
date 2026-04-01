import { redirect } from "next/navigation";
import { BadgeCheck, ShieldCheck, UserPlus2 } from "lucide-react";

import { RegisterForm } from "@/components/shared/register-form";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/server/services/auth-service";

const registerHighlights = [
  { icon: UserPlus2, title: "Role user", desc: "Akun baru langsung dibuat sebagai user operasional." },
  { icon: ShieldCheck, title: "Akses terarah", desc: "User diarahkan ke flow kasir, admin tetap mengelola katalog." },
  { icon: BadgeCheck, title: "Masuk setelah daftar", desc: "Sesudah registrasi Anda akan diarahkan ke halaman login." },
];

export default async function RegisterPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "admin" ? "/dashboard" : "/kasir");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-panel neon-surface section-grid rounded-2rem p-8 lg:p-12">
          <div className="flex items-start justify-between gap-4">
            <Badge>Register User</Badge>
            <ThemeToggle />
          </div>
          <div className="mt-6 space-y-4">
            <h1 className="max-w-2xl text-4xl font-black tracking-tight text-foreground sm:text-5xl">
              Buat akun baru untuk tim operasional kasir dengan alur registrasi yang rapi.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Registrasi dipisahkan dari admin agar pembagian role jelas: admin untuk kontrol sistem,
              user untuk operasional transaksi dan aktivitas harian di kasir.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {registerHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="bg-card/70">
                  <CardContent className="p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/12 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="mt-4 font-semibold text-foreground">{item.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="self-center">
          <RegisterForm />
        </section>
      </div>
    </main>
  );
}
