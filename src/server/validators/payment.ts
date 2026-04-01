import { z } from "zod";

export const midtransNotificationSchema = z.object({
  order_id: z.string().min(1, "Order ID Midtrans tidak valid"),
  status_code: z.string().min(1, "Status code Midtrans tidak valid"),
  gross_amount: z.union([z.string(), z.number()]).transform((value) => String(value)),
  signature_key: z.string().min(1, "Signature Midtrans tidak valid"),
  transaction_status: z.string().min(1, "Status transaksi Midtrans tidak valid"),
  fraud_status: z.string().optional(),
  transaction_id: z.string().optional(),
  payment_type: z.string().optional(),
  settlement_time: z.string().nullable().optional(),
  status_message: z.string().optional(),
});

export type MidtransNotificationInput = z.infer<typeof midtransNotificationSchema>;