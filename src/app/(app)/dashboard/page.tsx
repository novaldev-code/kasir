import { AlertTriangle, PackagePlus, ShoppingBag, Wallet, Zap } from "lucide-react";

import { SalesChartPanel } from "@/components/dashboard/sales-chart-panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { getDashboardData } from "@/server/services/dashboard-service";

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden bg-gradient-to-r from-primary/10 via-transparent to-secondary/10">
        <CardContent className="flex flex-col gap-5 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <PageHeader
              eyebrow="Dashboard"
              title="Pantau penjualan harian lewat control center yang rapi dan cepat"
              description="Ringkasan omzet, jumlah transaksi, produk terbaru, produk terlaris, dan indikator stok rendah hadir dalam satu grid yang mudah dibaca saat operasional berjalan."
            />
          </div>
          <div className="rounded-[1.75rem] border border-primary/20 bg-card/70 p-5 text-right shadow-[0_0_30px_rgba(59,130,246,0.12)]">
            <p className="text-[11px] uppercase tracking-[0.24em] text-primary">Mode</p>
            <p className="mt-2 text-2xl font-black text-glow">Live analytics</p>
            <p className="mt-2 text-sm text-muted-foreground">Realtime sales overview</p>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Penjualan hari ini"
          value={formatCurrency(data.summary.todaySales)}
          icon={<Wallet className="h-5 w-5" />}
          hint="Akumulasi total transaksi yang sudah berhasil masuk hari ini."
        />
        <StatCard
          title="Jumlah transaksi"
          value={String(data.summary.transactionCount)}
          icon={<ShoppingBag className="h-5 w-5" />}
          hint="Jumlah checkout yang sukses diproses sepanjang hari berjalan."
        />
        <StatCard
          title="Pendapatan"
          value={formatCurrency(data.summary.revenue)}
          icon={<PackagePlus className="h-5 w-5" />}
          hint="Nilai penjualan kotor yang tercatat pada dashboard hari ini."
        />
        <StatCard
          title="Produk stok rendah"
          value={String(data.lowStockCount)}
          icon={<AlertTriangle className="h-5 w-5" />}
          hint="Produk dengan stok 5 atau kurang yang perlu dicek segera."
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.95fr)]">
        <SalesChartPanel data={data.chart} />

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Produk terbaru</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.latestProducts.length ? (
                data.latestProducts.map((product) => (
                  <div key={product.id} className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-foreground">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sku}</p>
                      </div>
                      <Badge className="text-secondary">Baru</Badge>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <p className="font-semibold text-foreground">{formatCurrency(product.price)}</p>
                      <p className="text-muted-foreground">Stok {product.stock} {product.unit}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Belum ada produk tersimpan.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Produk terlaris</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.topProducts.length ? (
                data.topProducts.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
                    <div>
                      <p className="font-semibold text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Paling sering keluar di transaksi terbaru.</p>
                    </div>
                    <Badge>{Number(item.qty)} item</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Data penjualan belum tersedia.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <Card className="section-grid overflow-hidden">
        <CardHeader>
          <CardTitle>Snapshot operasional</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Chart terakhir</p>
            <p className="mt-3 font-semibold text-foreground">
              {data.chart.length ? data.chart[data.chart.length - 1]?.date : "Belum ada data"}
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Produk baru terakhir</p>
            <p className="mt-3 font-semibold text-foreground">
              {data.latestProducts[0] ? formatDateTime(data.latestProducts[0].createdAt) : "Belum ada produk"}
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-primary/20 bg-primary/10 p-5 shadow-[0_0_24px_rgba(59,130,246,0.12)]">
            <div className="flex items-center gap-3 text-primary">
              <Zap className="h-4 w-4" />
              <p className="text-[11px] uppercase tracking-[0.24em]">Saran hari ini</p>
            </div>
            <p className="mt-3 font-semibold text-foreground">Periksa produk stok rendah sebelum jam sibuk berikutnya agar kasir tetap lancar.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
