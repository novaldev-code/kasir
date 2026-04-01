import { CashierShell } from "@/components/pos/cashier-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { listProductCatalog } from "@/server/services/product-service";

export default async function CashierPage() {
  const products = await listProductCatalog();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Kasir"
        title="Proses checkout dengan alur yang fokus dan cepat"
        description="Pilih produk, atur qty di keranjang, input pembayaran, lalu simpan transaksi secara atomik."
      />

      {products.length ? (
        <CashierShell products={products} />
      ) : (
        <EmptyState
          title="Belum ada produk untuk dijual"
          description="Tambahkan minimal satu produk di halaman Produk sebelum memakai modul kasir." 
        />
      )}
    </div>
  );
}
