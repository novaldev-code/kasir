import { eq } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import { ensureAdminUser } from "@/server/services/auth-service";

const starterProducts = [
  { name: "Espresso Single", sku: "ESP-001", price: 18000, stock: 40, unit: "cup" },
  { name: "Americano", sku: "COF-002", price: 22000, stock: 35, unit: "cup" },
  { name: "Cappuccino", sku: "COF-003", price: 28000, stock: 28, unit: "cup" },
  { name: "Cafe Latte", sku: "COF-004", price: 30000, stock: 28, unit: "cup" },
  { name: "Kopi Susu Gula Aren", sku: "COF-005", price: 32000, stock: 32, unit: "cup" },
  { name: "Matcha Latte", sku: "NON-006", price: 33000, stock: 20, unit: "cup" },
  { name: "Chocolate Signature", sku: "NON-007", price: 30000, stock: 20, unit: "cup" },
  { name: "Lemon Tea", sku: "NON-008", price: 18000, stock: 24, unit: "cup" },
  { name: "Butter Croissant", sku: "PAS-009", price: 24000, stock: 18, unit: "pcs" },
  { name: "Pain Au Chocolat", sku: "PAS-010", price: 26000, stock: 14, unit: "pcs" },
  { name: "Cheesecake Slice", sku: "DES-011", price: 32000, stock: 12, unit: "slice" },
  { name: "Banana Bread", sku: "DES-012", price: 23000, stock: 16, unit: "slice" },
];

async function main() {
  await ensureAdminUser();

  for (const product of starterProducts) {
    const existing = await db.query.products.findFirst({
      where: eq(products.sku, product.sku),
    });

    if (existing) {
      await db
        .update(products)
        .set({
          name: product.name,
          price: product.price,
          stock: product.stock,
          unit: product.unit,
        })
        .where(eq(products.id, existing.id));
      continue;
    }

    await db.insert(products).values(product);
  }

  console.log(`Seed selesai. ${starterProducts.length} produk siap dipakai.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });
