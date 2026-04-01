import {
  createProduct,
  deleteProduct,
  getProductById,
  getProductBySku,
  listProducts,
  updateProduct,
} from "@/server/repositories/products-repository";
import { productSchema, type ProductInput } from "@/server/validators/product";
import { unstable_cache } from "next/cache";

import { CACHE_TAGS } from "@/server/lib/cache";

function normalizeCatalogSearch(search?: string) {
  return search?.trim().slice(0, 80) ?? "";
}

export async function listProductCatalog(search?: string) {
  const normalizedSearch = normalizeCatalogSearch(search);

  const getCachedProductCatalog = unstable_cache(
    async () => listProducts(normalizedSearch || undefined),
    ["product-catalog", normalizedSearch || "all"],
    {
      revalidate: 60,
      tags: [CACHE_TAGS.products],
    },
  );

  return getCachedProductCatalog();
}

export async function createProductEntry(input: ProductInput) {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Produk tidak valid");
  }

  const existing = await getProductBySku(parsed.data.sku);
  if (existing) {
    throw new Error("SKU sudah digunakan");
  }

  return createProduct(parsed.data);
}

export async function updateProductEntry(id: number, input: ProductInput) {
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Produk tidak valid");
  }

  const current = await getProductById(id);
  if (!current) {
    throw new Error("Produk tidak ditemukan");
  }

  const existing = await getProductBySku(parsed.data.sku);
  if (existing && existing.id !== id) {
    throw new Error("SKU sudah digunakan");
  }

  return updateProduct(id, parsed.data);
}

export async function deleteProductEntry(id: number) {
  const current = await getProductById(id);
  if (!current) {
    throw new Error("Produk tidak ditemukan");
  }

  await deleteProduct(id);
}
