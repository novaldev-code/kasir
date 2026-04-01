"use client";

import type { Route } from "next";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { CreditCard } from "lucide-react";

import { useToast } from "@/components/shared/toaster-provider";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        options?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

const midtransClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "";
const midtransScriptUrl = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

export function MidtransPayButton({
  token,
  redirectUrl,
  transactionId,
  label = "Lanjutkan pembayaran",
}: {
  token: string | null;
  redirectUrl: string | null;
  transactionId: number;
  label?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const transactionHref = useMemo(() => `/transactions/${transactionId}` as Route, [transactionId]);

  function redirectToDetail() {
    router.push(transactionHref);
    router.refresh();
  }

  function openSnapPayment() {
    if (!token && redirectUrl) {
      window.location.assign(redirectUrl);
      return;
    }

    if (!token) {
      toast({
        title: "Token pembayaran belum tersedia",
        description: "Coba refresh halaman ini atau buat ulang transaksi online.",
        variant: "error",
      });
      return;
    }

    if (!window.snap) {
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }

      toast({
        title: "Snap Midtrans belum siap",
        description: "Script pembayaran belum termuat. Coba lagi beberapa detik lagi.",
        variant: "error",
      });
      return;
    }

    window.snap.pay(token, {
      onSuccess: () => {
        toast({ title: "Pembayaran berhasil", description: "Status transaksi akan diperbarui otomatis." });
        redirectToDetail();
      },
      onPending: () => {
        toast({ title: "Pembayaran masih pending", description: "Kamu bisa lanjutkan dari detail transaksi kapan saja." });
        redirectToDetail();
      },
      onError: () => {
        toast({ title: "Pembayaran gagal", description: "Periksa status transaksi atau coba metode lain.", variant: "error" });
        redirectToDetail();
      },
      onClose: () => {
        toast({ title: "Popup ditutup", description: "Transaksi tetap tersimpan sebagai pending sampai dibayar." });
        redirectToDetail();
      },
    });
  }

  return (
    <>
      {midtransClientKey ? (
        <Script
          id="midtrans-snap-script"
          src={midtransScriptUrl}
          data-client-key={midtransClientKey}
          strategy="afterInteractive"
        />
      ) : null}
      <Button disabled={!token && !redirectUrl} onClick={openSnapPayment} variant="outline">
        <CreditCard className="h-4 w-4" />
        {label}
      </Button>
    </>
  );
}