import { z } from "zod";

const trimmedString = z.string().trim().min(1, "Wajib diisi");

export const productSchema = z.object({
  name: trimmedString.max(120, "Nama produk maksimal 120 karakter"),
  sku: trimmedString
    .max(32, "SKU maksimal 32 karakter")
    .transform((value) => value.toUpperCase())
    .refine((value) => /^[A-Z0-9][A-Z0-9-_/]{1,31}$/.test(value), {
      message: "SKU hanya boleh berisi huruf, angka, strip, garis bawah, atau slash",
    }),
  price: z.coerce.number().int("Harga harus bulat").min(0, "Harga tidak valid").max(1_000_000_000, "Harga terlalu besar"),
  stock: z.coerce.number().int("Stok harus bulat").min(0, "Stok tidak valid").max(1_000_000, "Stok terlalu besar"),
  unit: trimmedString.max(24, "Satuan maksimal 24 karakter"),
});

export type ProductInput = z.infer<typeof productSchema>;
