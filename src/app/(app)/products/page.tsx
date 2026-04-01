import { ProductsManager } from "@/components/pos/products-manager";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { requireAdminUser } from "@/server/services/auth-service";
import { listProductCatalog } from "@/server/services/product-service";

function normalizeSearchValue(value?: string | string[]) {
  const rawValue = Array.isArray(value) ? value[0] : value ?? "";
  return rawValue.trim().slice(0, 80);
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[] }>;
}) {
  await requireAdminUser();
  const params = (await searchParams) ?? {};
  const q = normalizeSearchValue(params.q);
  const products = await listProductCatalog(q);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Produk"
        title="Kelola katalog dan stok dari panel admin"
        description="Tambahkan produk baru, rapikan harga, dan jaga stok tetap akurat agar operasional kasir selalu siap jalan."
      />

      <form className="max-w-md" method="get">
        <Input defaultValue={q} name="q" placeholder="Cari produk berdasarkan nama atau SKU" />
      </form>

      {!products.length ? (
        <EmptyState
          title="Belum ada hasil"
          description="Tambahkan produk baru atau ubah kata kunci pencarian untuk melihat katalog yang tersimpan."
        />
      ) : null}

      <ProductsManager products={products} />
    </div>
  );
}
