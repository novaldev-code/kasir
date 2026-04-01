import { z } from "zod";

export const cartItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1, "Qty minimal 1").max(1_000, "Qty terlalu besar"),
});

const mergedItemsSchema = z
  .array(cartItemSchema)
  .min(1, "Keranjang masih kosong")
  .max(100, "Terlalu banyak item dalam satu transaksi")
  .transform((items) => {
    const mergedItems = new Map<number, { productId: number; quantity: number }>();

    for (const item of items) {
      const current = mergedItems.get(item.productId);
      if (current) {
        current.quantity += item.quantity;
      } else {
        mergedItems.set(item.productId, {
          productId: item.productId,
          quantity: item.quantity,
        });
      }
    }

    return [...mergedItems.values()];
  });

export const gatewayCheckoutSchema = z.object({
  items: mergedItemsSchema,
});

export const checkoutSchema = z.object({
  items: mergedItemsSchema,
  payment: z.coerce.number().int().min(0, "Pembayaran tidak valid").max(1_000_000_000, "Pembayaran terlalu besar"),
});

export type GatewayCheckoutInput = z.infer<typeof gatewayCheckoutSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;