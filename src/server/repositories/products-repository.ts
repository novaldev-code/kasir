import { asc, desc, eq, ilike, inArray, lte, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import type { ProductInput } from "@/server/validators/product";

export async function listProducts(search?: string) {
  const keyword = search?.trim();

  return db.query.products.findMany({
    where: keyword
      ? or(
          ilike(products.name, `%${keyword}%`),
          ilike(products.sku, `%${keyword}%`),
        )
      : undefined,
    orderBy: [asc(products.name)],
  });
}

export async function getProductById(id: number) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
  });
}

export async function getProductBySku(sku: string) {
  return db.query.products.findFirst({
    where: eq(products.sku, sku),
  });
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) {
    return [];
  }

  return db.query.products.findMany({
    where: inArray(products.id, ids),
  });
}

export async function createProduct(payload: ProductInput) {
  const [product] = await db.insert(products).values(payload).returning();
  return product;
}

export async function updateProduct(id: number, payload: ProductInput) {
  const [product] = await db
    .update(products)
    .set(payload)
    .where(eq(products.id, id))
    .returning();
  return product;
}

export async function deleteProduct(id: number) {
  const [product] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning();
  return product;
}

export async function countLowStock(threshold = 5) {
  const [result] = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(lte(products.stock, threshold));

  return Number(result?.count ?? 0);
}

export async function listLatestProducts(limit = 5) {
  return db.query.products.findMany({
    orderBy: [desc(products.createdAt)],
    limit,
  });
}
