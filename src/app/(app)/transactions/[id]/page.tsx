import Link from "next/link";
import { notFound } from "next/navigation";

import { MidtransPayButton } from "@/components/pos/midtrans-pay-button";
import { ReceiptActions } from "@/components/pos/receipt-actions";
import { PageHeader } from "@/components/shared/page-header";
import { PaymentMethodBadge, PaymentStatusBadge } from "@/components/shared/payment-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  isPendingPaymentStatus,
} from "@/lib/payment";
import { getTransactionDetail } from "@/server/services/transaction-service";

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const transaction = await getTransactionDetail(Number(id));

  if (!transaction) {
    notFound();
  }

  const showPayButton =
    transaction.paymentMethod === "midtrans" &&
    isPendingPaymentStatus(transaction.paymentStatus);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <PageHeader
          eyebrow="Struk"
          title={`Invoice ${transaction.invoiceNumber}`}
          description="Detail transaksi lengkap dengan status pembayaran, metode bayar, dan layout invoice modern yang tetap siap dicetak dari browser."
        />
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/transactions">Kembali ke riwayat</Link>
          </Button>
          {showPayButton ? (
            <MidtransPayButton
              token={transaction.snapToken}
              redirectUrl={transaction.snapRedirectUrl}
              transactionId={transaction.id}
            />
          ) : null}
          <ReceiptActions />
        </div>
      </div>

      <Card className="print-surface mx-auto max-w-3xl overflow-hidden">
        <CardHeader className="border-b border-dashed border-border/80 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-primary">VerShop</p>
              <CardTitle className="mt-2 text-2xl">{transaction.invoiceNumber}</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">{formatDateTime(transaction.createdAt)}</p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>Kasir</p>
              <p className="font-semibold text-foreground">{transaction.creator.name}</p>
              <p>{transaction.creator.email}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Metode</p>
              <div className="mt-3">
                <PaymentMethodBadge method={transaction.paymentMethod} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{getPaymentMethodLabel(transaction.paymentMethod)}</p>
            </div>
            <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Status</p>
              <div className="mt-3">
                <PaymentStatusBadge status={transaction.paymentStatus} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{getPaymentStatusLabel(transaction.paymentStatus)}</p>
            </div>
            <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Gateway</p>
              <p className="mt-3 font-semibold text-foreground">{transaction.paymentProvider ?? "Internal POS"}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {transaction.gatewayTransactionId ?? "Belum ada ID gateway"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {transaction.items.map((item) => (
              <div key={item.id} className="grid receipt-grid gap-3 rounded-[1.5rem] border border-border/70 bg-card/70 p-4 text-sm print:border-slate-200 print:bg-white">
                <div>
                  <p className="font-semibold text-foreground print:text-black">{item.product.name}</p>
                  <p className="text-muted-foreground print:text-slate-600">
                    {item.quantity} x {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="font-semibold text-foreground print:text-black">{formatCurrency(item.quantity * item.price)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-[1.5rem] border border-border/70 bg-card/70 p-4 text-sm print:bg-white">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground print:text-slate-600">Total</span>
              <span className="font-semibold text-foreground print:text-black">{formatCurrency(transaction.totalPrice)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground print:text-slate-600">Pembayaran</span>
              <span className="font-semibold text-foreground print:text-black">
                {transaction.payment > 0 ? formatCurrency(transaction.payment) : "Menunggu pembayaran"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground print:text-slate-600">Kembalian</span>
              <span className="font-semibold text-foreground print:text-black">{formatCurrency(transaction.change)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-border/80 pt-3 text-base">
              <span className="font-semibold text-foreground print:text-black">Status akhir</span>
              <span className="font-bold text-foreground print:text-black">{getPaymentStatusLabel(transaction.paymentStatus)}</span>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground print:text-slate-700">
            {showPayButton
              ? "Transaksi ini masih menunggu pembayaran. Kamu bisa lanjutkan dari tombol Midtrans di atas."
              : "Terima kasih. Simpan struk ini sebagai bukti transaksi."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}