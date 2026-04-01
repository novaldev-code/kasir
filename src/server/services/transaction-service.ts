import { and, eq, gte, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/db";
import { products, transactionItems, transactions } from "@/db/schema";
import { isFinalFailedPaymentStatus, isPendingPaymentStatus } from "@/lib/payment";
import { CACHE_TAGS } from "@/server/lib/cache";
import {
  createMidtransSnapTransaction,
  mapMidtransTransactionStatus,
  verifyMidtransSignature,
} from "@/server/lib/midtrans";
import { getProductsByIds } from "@/server/repositories/products-repository";
import {
  getTransactionById,
  getTransactionByInvoiceNumber,
  listTransactions,
} from "@/server/repositories/transactions-repository";
import type { MidtransNotificationInput } from "@/server/validators/payment";
import {
  checkoutSchema,
  gatewayCheckoutSchema,
  type CheckoutInput,
  type GatewayCheckoutInput,
} from "@/server/validators/transaction";
import type { CheckoutResult } from "@/types";
import type { SessionUser } from "@/types/auth";

function buildInvoiceNumber(date: Date, sequence: number) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `INV-${year}${month}${day}-${String(sequence).padStart(4, "0")}`;
}

function parseSettlementTime(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

async function buildPreparedCheckout(itemsInput: GatewayCheckoutInput["items"]) {
  const parsed = gatewayCheckoutSchema.safeParse({ items: itemsInput });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Payload checkout tidak valid");
  }

  const productIds = [...new Set(parsed.data.items.map((item) => item.productId))];
  const catalog = await getProductsByIds(productIds);
  const productMap = new Map(catalog.map((product) => [product.id, product]));

  const normalizedItems = parsed.data.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("Produk tidak ditemukan");
    }

    if (product.stock < item.quantity) {
      throw new Error(`Stok ${product.name} tidak cukup`);
    }

    return {
      productId: product.id,
      quantity: item.quantity,
      price: product.price,
      productName: product.name,
      sku: product.sku,
    };
  });

  const totalPrice = normalizedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return {
    normalizedItems,
    totalPrice,
  };
}

async function createTransactionWithReservedStock(input: {
  actor: SessionUser;
  totalPrice: number;
  payment: number;
  change: number;
  paymentMethod: CheckoutResult["paymentMethod"];
  paymentStatus: CheckoutResult["paymentStatus"];
  paymentProvider?: CheckoutResult["paymentProvider"];
  items: Array<{
    productId: number;
    quantity: number;
    price: number;
    productName: string;
  }>;
}) {
  return db.transaction(async (tx) => {
    const [counter] = await tx
      .select({ count: sql<number>`count(*)` })
      .from(transactions)
      .where(
        and(
          sql`date(${transactions.createdAt}) = current_date`,
          eq(transactions.createdBy, input.actor.id),
        ),
      );

    const invoiceNumber = buildInvoiceNumber(
      new Date(),
      Number(counter?.count ?? 0) + 1,
    );

    const [transaction] = await tx
      .insert(transactions)
      .values({
        invoiceNumber,
        totalPrice: input.totalPrice,
        payment: input.payment,
        change: input.change,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentStatus,
        paymentProvider: input.paymentProvider ?? null,
        gatewayOrderId: input.paymentMethod === "midtrans" ? invoiceNumber : null,
        paidAt: input.paymentStatus === "paid" ? new Date() : null,
        createdBy: input.actor.id,
      })
      .returning();

    for (const item of input.items) {
      await tx.insert(transactionItems).values({
        transactionId: transaction.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      });

      const [updatedProduct] = await tx
        .update(products)
        .set({ stock: sql`${products.stock} - ${item.quantity}` })
        .where(and(eq(products.id, item.productId), gte(products.stock, item.quantity)))
        .returning({ id: products.id });

      if (!updatedProduct) {
        throw new Error(`Stok ${item.productName} berubah dan tidak mencukupi`);
      }
    }

    return transaction;
  });
}

async function restoreReservedStock(transactionId: number) {
  await db.transaction(async (tx) => {
    const items = await tx
      .select({
        productId: transactionItems.productId,
        quantity: transactionItems.quantity,
      })
      .from(transactionItems)
      .where(eq(transactionItems.transactionId, transactionId));

    for (const item of items) {
      await tx
        .update(products)
        .set({ stock: sql`${products.stock} + ${item.quantity}` })
        .where(eq(products.id, item.productId));
    }
  });
}

function toCheckoutResult(
  transaction: typeof transactions.$inferSelect,
): CheckoutResult {
  return {
    transactionId: transaction.id,
    invoiceNumber: transaction.invoiceNumber,
    totalPrice: transaction.totalPrice,
    payment: transaction.payment,
    change: transaction.change,
    createdAt: transaction.createdAt,
    paymentMethod: transaction.paymentMethod,
    paymentStatus: transaction.paymentStatus,
    paymentProvider: transaction.paymentProvider ?? null,
    snapToken: transaction.snapToken ?? null,
    snapRedirectUrl: transaction.snapRedirectUrl ?? null,
  };
}

export async function listTransactionHistory() {
  const getCachedTransactionHistory = unstable_cache(
    async () => listTransactions(),
    ["transaction-history"],
    {
      revalidate: 30,
      tags: [CACHE_TAGS.transactions],
    },
  );

  return getCachedTransactionHistory();
}

export async function getTransactionDetail(id: number) {
  const getCachedTransactionDetail = unstable_cache(
    async () => getTransactionById(id),
    ["transaction-detail", String(id)],
    {
      revalidate: 30,
      tags: [CACHE_TAGS.transactions],
    },
  );

  return getCachedTransactionDetail();
}

export async function checkoutCart(
  input: CheckoutInput,
  actor: SessionUser,
): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Payload checkout tidak valid");
  }

  const prepared = await buildPreparedCheckout(parsed.data.items);

  if (parsed.data.payment < prepared.totalPrice) {
    throw new Error("Pembayaran kurang dari total belanja");
  }

  const payment = parsed.data.payment;
  const change = payment - prepared.totalPrice;

  const transaction = await createTransactionWithReservedStock({
    actor,
    totalPrice: prepared.totalPrice,
    payment,
    change,
    paymentMethod: "cash",
    paymentStatus: "paid",
    items: prepared.normalizedItems,
  });

  return toCheckoutResult(transaction);
}

export async function createMidtransCheckout(
  input: GatewayCheckoutInput,
  actor: SessionUser,
): Promise<CheckoutResult> {
  const prepared = await buildPreparedCheckout(input.items);

  const transaction = await createTransactionWithReservedStock({
    actor,
    totalPrice: prepared.totalPrice,
    payment: 0,
    change: 0,
    paymentMethod: "midtrans",
    paymentStatus: "pending",
    paymentProvider: "midtrans",
    items: prepared.normalizedItems,
  });

  try {
    const snap = await createMidtransSnapTransaction({
      orderId: transaction.invoiceNumber,
      grossAmount: prepared.totalPrice,
      customer: {
        firstName: actor.name,
        email: actor.email,
      },
      items: prepared.normalizedItems.map((item) => ({
        id: `${item.productId}`,
        price: item.price,
        quantity: item.quantity,
        name: item.productName,
      })),
    });

    const [updatedTransaction] = await db
      .update(transactions)
      .set({
        snapToken: snap.token,
        snapRedirectUrl: snap.redirectUrl,
      })
      .where(eq(transactions.id, transaction.id))
      .returning();

    return toCheckoutResult(updatedTransaction);
  } catch (error) {
    await restoreReservedStock(transaction.id);
    await db
      .update(transactions)
      .set({
        paymentStatus: "failed",
      })
      .where(eq(transactions.id, transaction.id));

    throw new Error(
      error instanceof Error
        ? error.message
        : "Gagal membuat pembayaran online",
    );
  }
}

export async function handleMidtransNotification(payload: MidtransNotificationInput) {
  if (!verifyMidtransSignature(payload)) {
    throw new Error("Signature Midtrans tidak valid");
  }

  const transaction = await getTransactionByInvoiceNumber(payload.order_id);

  if (!transaction) {
    throw new Error(`Invoice ${payload.order_id} tidak ditemukan`);
  }

  const nextPaymentStatus = mapMidtransTransactionStatus(payload);

  return db.transaction(async (tx) => {
    const freshTransaction = await tx.query.transactions.findFirst({
      where: eq(transactions.id, transaction.id),
      with: {
        items: true,
      },
    });

    if (!freshTransaction) {
      throw new Error(`Invoice ${payload.order_id} tidak ditemukan`);
    }

    const shouldRestoreStock =
      freshTransaction.paymentMethod === "midtrans" &&
      isPendingPaymentStatus(freshTransaction.paymentStatus) &&
      isFinalFailedPaymentStatus(nextPaymentStatus);

    if (shouldRestoreStock) {
      for (const item of freshTransaction.items) {
        await tx
          .update(products)
          .set({ stock: sql`${products.stock} + ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }
    }

    const paidAt = nextPaymentStatus === "paid"
      ? parseSettlementTime(payload.settlement_time) ?? freshTransaction.paidAt ?? new Date()
      : freshTransaction.paidAt;

    const payment = nextPaymentStatus === "paid"
      ? freshTransaction.totalPrice
      : freshTransaction.payment;

    const change = nextPaymentStatus === "paid" ? 0 : freshTransaction.change;

    const [updatedTransaction] = await tx
      .update(transactions)
      .set({
        paymentStatus: nextPaymentStatus,
        payment,
        change,
        paidAt: paidAt ?? null,
        gatewayOrderId: payload.order_id,
        gatewayTransactionId: payload.transaction_id ?? freshTransaction.gatewayTransactionId,
      })
      .where(eq(transactions.id, freshTransaction.id))
      .returning();

    return updatedTransaction;
  });
}