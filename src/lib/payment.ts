import type { PaymentMethod, PaymentStatus } from "@/types";

export const paymentMethodLabelMap: Record<PaymentMethod, string> = {
  cash: "Tunai",
  midtrans: "Midtrans",
};

export const paymentStatusLabelMap: Record<PaymentStatus, string> = {
  pending: "Menunggu bayar",
  challenge: "Perlu verifikasi",
  paid: "Lunas",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  cancelled: "Dibatalkan",
  refunded: "Refund",
};

export const paymentStatusToneMap: Record<PaymentStatus, string> = {
  pending: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  challenge: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  paid: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  failed: "border-rose-400/30 bg-rose-400/10 text-rose-200",
  expired: "border-orange-400/30 bg-orange-400/10 text-orange-200",
  cancelled: "border-slate-400/30 bg-slate-400/10 text-slate-200",
  refunded: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200",
};

export function getPaymentMethodLabel(method: PaymentMethod) {
  return paymentMethodLabelMap[method] ?? method;
}

export function getPaymentStatusLabel(status: PaymentStatus) {
  return paymentStatusLabelMap[status] ?? status;
}

export function isPendingPaymentStatus(status: PaymentStatus) {
  return status === "pending" || status === "challenge";
}

export function isFinalFailedPaymentStatus(status: PaymentStatus) {
  return status === "failed" || status === "expired" || status === "cancelled";
}

export function isPaidPaymentStatus(status: PaymentStatus) {
  return status === "paid";
}