import type { Route } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaymentMethodBadge, PaymentStatusBadge } from "@/components/shared/payment-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { listTransactionHistory } from "@/server/services/transaction-service";

export default async function TransactionsPage() {
  const transactions = await listTransactionHistory();

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden bg-gradient-to-r from-secondary/10 via-transparent to-primary/10">
        <CardContent className="p-6">
          <PageHeader
            eyebrow="Riwayat"
            title="Lihat transaksi terbaru, status pembayaran, dan buka struk kapan saja"
            description="Riwayat sekarang menampilkan metode bayar dan status live agar invoice cash maupun Midtrans tetap mudah dipantau saat operasional sibuk."
          />
        </CardContent>
      </Card>

      {transactions.length ? (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Kasir</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Pembayaran</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-semibold text-primary">{transaction.invoiceNumber}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDateTime(transaction.createdAt)}</TableCell>
                    <TableCell>{transaction.creator.name}</TableCell>
                    <TableCell>
                      <PaymentMethodBadge method={transaction.paymentMethod} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={transaction.paymentStatus} />
                    </TableCell>
                    <TableCell>{formatCurrency(transaction.totalPrice)}</TableCell>
                    <TableCell>
                      {transaction.payment > 0 ? formatCurrency(transaction.payment) : "-"}
                    </TableCell>
                    <TableCell>{transaction.items.length}</TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/transactions/${transaction.id}` as Route}>Detail</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="Belum ada transaksi"
          description="Setelah checkout pertama berhasil, riwayat transaksi akan tampil di sini."
        />
      )}
    </div>
  );
}