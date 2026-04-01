import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  Package2,
  Receipt,
  ShoppingCart,
} from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { listProductCatalog } from "@/server/services/product-service";

const features = [
  {
    title: "Kasir cepat",
    description: "Tambah item, hitung total, dan checkout tanpa ribet.",
    icon: ShoppingCart,
  },
  {
    title: "Stok rapi",
    description: "Perubahan stok tervalidasi langsung saat transaksi.",
    icon: Package2,
  },
  {
    title: "Struk jelas",
    description:
      "Riwayat dan invoice tetap enak dibaca saat operasional sibuk.",
    icon: Receipt,
  },
];

export default async function HomePage() {
  const products = await listProductCatalog();
  const featuredProducts = products.slice(0, 6);

  return (
    <main className="min-h-screen overflow-hidden" id="top">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <header className="sticky top-4 z-30">
          <div className="glass-panel neon-surface flex items-center justify-between rounded-[2rem] px-4 py-4 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-primary shadow-[0_0_28px_rgba(59,130,246,0.18)]">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                  VerShop
                </p>
                <p className="text-xs text-muted-foreground">
                  POS yang rapi dan cepat
                </p>
              </div>
            </div>

            <nav className="hidden items-center gap-2 lg:flex">
              <a
                className="rounded-full border border-border/70 bg-background/55 px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
                href="#produk"
              >
                Produk
              </a>
              <a
                className="rounded-full border border-border/70 bg-background/55 px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
                href="#fitur"
              >
                Fitur
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button asChild variant="ghost">
                <Link href="/login">Masuk</Link>
              </Button>
              <Button asChild className="hidden sm:inline-flex">
                <Link href="/kasir">
                  Buka kasir
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-8 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div className="space-y-6">
            <Badge>VerShop POS</Badge>
            <div className="space-y-4">
              <h1 className="max-w-4xl text-5xl font-black tracking-tight text-foreground sm:text-6xl">
                Kasir modern yang cepat, simpel, dan menyenangkan untuk
                digunakan setiap hari.
              </h1>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Fokus ke transaksi, produk, dan riwayat penjualan. Tidak banyak
                teks, tidak membingungkan, langsung terasa fungsinya.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/kasir">
                  Mulai transaksi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/products">Lihat katalog</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="glass-panel rounded-[1.6rem] p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Produk
                </p>
                <p className="mt-3 text-2xl font-black text-foreground">
                  {products.length}
                </p>
              </div>
              <div className="glass-panel rounded-[1.6rem] p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Mode
                </p>
                <p className="mt-3 text-2xl font-black text-foreground">
                  Realtime
                </p>
              </div>
              <div className="glass-panel rounded-[1.6rem] p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Tampilan
                </p>
                <p className="mt-3 text-2xl font-black text-foreground">
                  Clean
                </p>
              </div>
            </div>
          </div>

          <Card className="section-grid overflow-hidden">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between rounded-[1.5rem] border border-border/70 bg-card/70 px-4 py-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-primary">
                    Preview
                  </p>
                  <p className="mt-1 text-xl font-semibold">Katalog produk</p>
                </div>
                <div className="rounded-full border border-secondary/25 bg-secondary/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-secondary">
                  Live
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {featuredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4 transition-all duration-200 hover:border-primary/25 hover:bg-primary/10"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">
                          {product.name}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {product.sku}
                        </p>
                      </div>
                      <div className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-secondary">
                        {product.stock} {product.unit}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-lg font-black text-foreground">
                        {formatCurrency(product.price)}
                      </p>
                      <BadgeDollarSign className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="py-10" id="fitur">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                Fitur inti
              </p>
              <h2 className="mt-2 text-3xl font-bold text-foreground">
                Yang penting saja
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/transactions">Lihat transaksi</Link>
            </Button>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/12 text-primary shadow-[0_0_24px_rgba(59,130,246,0.12)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="py-10" id="produk">
          <Card className="overflow-hidden bg-gradient-to-r from-primary/12 via-transparent to-secondary/12">
            <CardContent className="flex flex-col gap-5 p-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-primary">
                  Produk
                </p>
                <h2 className="mt-3 text-3xl font-bold text-foreground">
                  Buka katalog, pilih item, lalu langsung transaksi
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                  Halaman utama sekarang dibuat lebih tenang, lebih ringan, dan
                  lebih fokus ke isi yang memang penting.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/products">
                    Lihat semua produk
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">Masuk ke dashboard</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
