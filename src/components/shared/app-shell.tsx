"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  House,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShoppingCart,
  Sparkles,
} from "lucide-react";

import { LogoutButton } from "@/components/shared/logout-button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/auth";

type NavItem = {
  href: Route;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
  roles: SessionUser["role"][];
};

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Ringkasan performa, chart, dan overview bisnis.",
    icon: LayoutDashboard,
    roles: ["admin", "user"],
  },
  {
    href: "/kasir",
    label: "Kasir",
    description: "Keranjang, pembayaran, dan checkout yang fokus.",
    icon: ShoppingCart,
    roles: ["admin", "user"],
  },
  {
    href: "/products",
    label: "Produk",
    description: "Kelola katalog, harga, dan stok dengan cepat.",
    icon: Package,
    roles: ["admin"],
  },
  {
    href: "/transactions",
    label: "Transaksi",
    description: "Riwayat invoice, detail item, dan jejak penjualan.",
    icon: ReceiptText,
    roles: ["admin", "user"],
  },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: SessionUser;
}) {
  const pathname = usePathname();
  const visibleNavItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-mesh">
      <div className="mx-auto grid min-h-screen max-w-[1680px] gap-6 px-4 py-6 xl:grid-cols-[300px_minmax(0,1fr)] xl:px-6">
        <aside className="no-print xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)]">
          <Card className="section-grid flex h-full flex-col overflow-hidden p-6">
            <div className="flex-1 space-y-8 overflow-y-auto pr-2 xl:pb-4">
              <div className="space-y-4">
                <Badge>VerShop</Badge>
                <div className="rounded-[1.75rem] border border-border/70 bg-card/70 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary shadow-[0_0_28px_rgba(59,130,246,0.18)]">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">VerShop</p>
                      <p className="text-xs text-muted-foreground">Smart commerce workspace</p>
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold leading-tight text-glow">Operasional cepat, tampil premium.</h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {user.role === "admin"
                      ? "Admin memegang kontrol katalog, dashboard, dan kualitas operasional dari satu panel."
                      : "User fokus penuh ke workflow kasir dan transaksi tanpa distraksi menu yang tidak perlu."}
                  </p>
                </div>
              </div>

              <Link
                className="group flex items-center gap-3 rounded-2xl border border-secondary/25 bg-secondary/10 px-4 py-3 text-sm font-medium text-secondary transition-all duration-200 hover:border-secondary/40 hover:bg-secondary/15 hover:text-secondary"
                href="/"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-secondary/25 bg-secondary/12 text-secondary transition-all group-hover:scale-[1.03]">
                  <House className="h-4 w-4" />
                </span>
                <span>Kembali ke Beranda</span>
              </Link>

              <nav className="space-y-3">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      className={cn(
                        "group flex items-start gap-3 rounded-[1.6rem] border px-4 py-4 transition-all duration-200",
                        active
                          ? "border-primary/30 bg-primary/12 text-primary shadow-[0_0_24px_rgba(59,130,246,0.18)]"
                          : "border-border/70 bg-background/65 text-muted-foreground hover:border-secondary/30 hover:bg-accent/80 hover:text-foreground",
                      )}
                      href={item.href}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all",
                          active
                            ? "border-primary/30 bg-primary/12 text-primary"
                            : "border-border/70 bg-card/70 text-muted-foreground group-hover:border-secondary/30 group-hover:text-secondary",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{item.label}</span>
                        <span className={cn("mt-1 block text-xs leading-5", active ? "text-primary/80" : "text-muted-foreground")}>
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 space-y-4 rounded-[1.75rem] border border-border/70 bg-card/70 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-foreground">{user.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
                  <p className="mt-3 text-[11px] uppercase tracking-[0.24em] text-primary">Role {user.role}</p>
                </div>
                <div className="rounded-2xl border border-secondary/20 bg-secondary/10 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-secondary">
                  Online
                </div>
              </div>
              <div className="flex gap-3">
                <ThemeToggle />
                <div className="flex-1">
                  <LogoutButton />
                </div>
              </div>
            </div>
          </Card>
        </aside>

        <main className="space-y-6 pb-8">
          <div className="rounded-[2rem] border border-border/70 bg-card/70 px-5 py-4 backdrop-blur">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-primary">POS control center</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {user.role === "admin"
                    ? "Monitor transaksi, stok, katalog, dan checkout dalam satu workspace admin."
                    : "Jalankan transaksi lebih cepat dari workspace user yang fokus ke operasional kasir."}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <div className="flex items-center gap-3 rounded-full border border-border/70 bg-background/70 px-4 py-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_16px_rgba(59,130,246,0.8)]" />
                  Live Mode
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={`top-${item.href}`}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "border-primary/30 bg-primary/12 text-primary shadow-[0_0_24px_rgba(59,130,246,0.14)]"
                        : "border-border/70 bg-background/55 text-muted-foreground hover:border-secondary/30 hover:bg-secondary/10 hover:text-foreground",
                    )}
                    href={item.href}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-secondary/25 bg-secondary/10 px-4 py-2 text-sm font-medium text-secondary transition-all hover:border-secondary/40 hover:bg-secondary/15"
                href="/"
              >
                <span>Beranda</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}