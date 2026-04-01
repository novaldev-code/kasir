import { and, desc, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { products, transactionItems, transactions } from "@/db/schema";

const PAID_STATUS = "paid" as const;

export async function listTransactions() {
  return db.query.transactions.findMany({
    orderBy: [desc(transactions.createdAt)],
    with: {
      creator: true,
      items: {
        with: {
          product: true,
        },
      },
    },
  });
}

export async function getTransactionById(id: number) {
  return db.query.transactions.findFirst({
    where: eq(transactions.id, id),
    with: {
      creator: true,
      items: {
        with: {
          product: true,
        },
      },
    },
  });
}

export async function getTransactionByInvoiceNumber(invoiceNumber: string) {
  return db.query.transactions.findFirst({
    where: eq(transactions.invoiceNumber, invoiceNumber),
    with: {
      items: true,
    },
  });
}

export async function getDashboardSummaryByDateRange(start: Date, end: Date) {
  const [summary] = await db
    .select({
      todaySales: sql<number>`coalesce(sum(${transactions.totalPrice}), 0)`,
      transactionCount: sql<number>`count(*)`,
      revenue: sql<number>`coalesce(sum(${transactions.totalPrice}), 0)`,
    })
    .from(transactions)
    .where(
      and(
        gte(transactions.createdAt, start),
        lt(transactions.createdAt, end),
        eq(transactions.paymentStatus, PAID_STATUS),
      ),
    );

  return {
    todaySales: Number(summary?.todaySales ?? 0),
    transactionCount: Number(summary?.transactionCount ?? 0),
    revenue: Number(summary?.revenue ?? 0),
  };
}

export async function getDailySales(days: number) {
  const result = await db
    .select({
      date: sql<string>`to_char(date_trunc('day', ${transactions.createdAt}), 'YYYY-MM-DD')`,
      total: sql<number>`coalesce(sum(${transactions.totalPrice}), 0)`,
    })
    .from(transactions)
    .where(eq(transactions.paymentStatus, PAID_STATUS))
    .groupBy(sql`date_trunc('day', ${transactions.createdAt})`)
    .orderBy(sql`date_trunc('day', ${transactions.createdAt}) desc`)
    .limit(days);

  return result
    .map((item) => ({
      date: item.date,
      total: Number(item.total),
    }))
    .reverse();
}

export async function listTopProducts(limit = 5) {
  return db
    .select({
      productId: products.id,
      name: products.name,
      qty: sql<number>`coalesce(sum(${transactionItems.quantity}), 0)`,
    })
    .from(transactionItems)
    .innerJoin(products, eq(products.id, transactionItems.productId))
    .innerJoin(transactions, eq(transactions.id, transactionItems.transactionId))
    .where(eq(transactions.paymentStatus, PAID_STATUS))
    .groupBy(products.id, products.name)
    .orderBy(sql`coalesce(sum(${transactionItems.quantity}), 0) desc`)
    .limit(limit);
}