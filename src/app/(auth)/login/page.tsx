import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole, Sparkles, UserRoundPlus, WalletCards } from "lucide-react";

import { LoginForm } from "@/components/shared/login-form";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser, getHomePathForRole } from "@/server/services/auth-service";

const loginHighlights = [
  { icon: LockKeyhole, title: "Session aman", desc: "Login admin dan user dipisahkan dengan sesi terproteksi." },
  { icon: WalletCards, title: "Akses cepat", desc: "User langsung fokus ke kasir, admin ke dashboard kontrol." },
  { icon: Sparkles, title: "UI premium", desc: "Dashboard VerShop yang clean dan fokus untuk operasional harian." },
];

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(getHomePathForRole(user.role));
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-panel neon-surface section-grid rounded-2rem p-8 lg:p-12">
          <div className="flex items-start justify-between gap-4">
            <Badge>Secure Access</Badge>
            <ThemeToggle />
          </div>
          <div className="mt-6 space-y-4">
            <h1 className="max-w-2xl text-4xl font-black tracking-tight text-foreground sm:text-5xl">
              Masuk ke VerShop untuk workflow POS yang cepat, rapi, dan presisi.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Admin mengontrol katalog dan analytics, sedangkan user bergerak cepat di alur kasir dan transaksi.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/register">
                <UserRoundPlus className="h-4 w-4" />
                Register user baru
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {loginHighlights.map((item) => {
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
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
