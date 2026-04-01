"use client";

import type { Route } from "next";
import Script from "next/script";
import { useDeferredValue, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Minus, Plus, ShoppingCart, Trash2, Wallet } from "lucide-react";

import { useCartStore } from "@/components/pos/cart-store";
import { useToast } from "@/components/shared/toaster-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Product } from "@/db/schema";
import { formatCurrency } from "@/lib/format";
import {
  checkoutAction,
  createMidtransPaymentAction,
} from "@/server/actions/transaction";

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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function CashierShell({ products }: { products: Product[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [payment, setPayment] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [isCashPending, startCashTransition] = useTransition();
  const [isOnlinePending, startOnlineTransition] = useTransition();
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const setQty = useCartStore((state) => state.setQty);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);
  const productMap = new Map(products.map((product) => [product.id, product]));

  const filteredProducts = products.filter((product) => {
    if (!deferredQuery) {
      return true;
    }

    const haystack = `${product.name} ${product.sku}`.toLowerCase();
    return haystack.includes(deferredQuery);
  });

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const changePreview = Math.max(0, Number(payment || 0) - total);

  function closeCheckoutPanels() {
    setCheckoutOpen(false);
    setMobileCartOpen(false);
  }

  function goToTransactionDetail(transactionId: number) {
    router.push(`/transactions/${transactionId}` as Route);
    router.refresh();
  }

  function openMidtransPayment(data: {
    transactionId: number;
    invoiceNumber: string;
    snapToken: string | null;
    snapRedirectUrl: string | null;
  }) {
    clear();
    setPayment("");
    closeCheckoutPanels();
    toast({
      title: "Sesi pembayaran dibuat",
      description: `Invoice ${data.invoiceNumber} siap dibayar via Midtrans.`,
    });

    if (!data.snapToken && data.snapRedirectUrl) {
      window.location.assign(data.snapRedirectUrl);
      return;
    }

    if (!data.snapToken || !window.snap) {
      if (data.snapRedirectUrl) {
        window.location.assign(data.snapRedirectUrl);
        return;
      }

      toast({
        title: "Snap Midtrans belum siap",
        description: "Buka detail transaksi untuk melanjutkan pembayaran.",
        variant: "error",
      });
      goToTransactionDetail(data.transactionId);
      return;
    }

    window.snap.pay(data.snapToken, {
      onSuccess: () => {
        toast({ title: "Pembayaran berhasil", description: `Invoice ${data.invoiceNumber} sudah lunas.` });
        goToTransactionDetail(data.transactionId);
      },
      onPending: () => {
        toast({ title: "Pembayaran masih pending", description: "Kamu bisa melanjutkan dari detail transaksi." });
        goToTransactionDetail(data.transactionId);
      },
      onError: () => {
        toast({ title: "Pembayaran gagal", description: "Cek detail transaksi untuk melihat status terbaru.", variant: "error" });
        goToTransactionDetail(data.transactionId);
      },
      onClose: () => {
        toast({ title: "Popup ditutup", description: "Transaksi tetap tersimpan sebagai pending." });
        goToTransactionDetail(data.transactionId);
      },
    });
  }

  function renderCart() {
    return (
      <div className="flex h-full flex-col gap-4">
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">Keranjang</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Total final, stok, dan status pembayaran diverifikasi ulang di server.
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {items.length ? (
            items.map((item) => {
              const product = productMap.get(item.productId);
              const maxStock = product?.stock ?? item.qty;
              return (
                <div key={item.productId} className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} / item</p>
                    </div>
                    <button
                      className="rounded-full border border-border/70 bg-background/70 p-2 text-muted-foreground hover:border-rose-400/40 hover:text-rose-400"
                      onClick={() => removeItem(item.productId)}
                      type="button"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-2 py-1">
                      <button
                        className="rounded-full p-1 text-muted-foreground hover:bg-accent/85 hover:text-primary"
                        onClick={() => setQty(item.productId, item.qty - 1)}
                        type="button"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-foreground">{item.qty}</span>
                      <button
                        className="rounded-full p-1 text-muted-foreground hover:bg-accent/85 hover:text-secondary"
                        onClick={() => setQty(item.productId, clamp(item.qty + 1, 1, maxStock))}
                        type="button"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-semibold text-foreground">{formatCurrency(item.qty * item.price)}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <Card className="bg-card/70 shadow-none hover:translate-y-0 hover:shadow-none">
              <CardContent className="pt-6 text-sm leading-7 text-muted-foreground">
                Belum ada item. Tambahkan produk dari grid sebelah kiri untuk memulai transaksi.
              </CardContent>
            </Card>
          )}
        </div>

        <div className="rounded-[1.75rem] border border-primary/20 bg-gradient-to-br from-primary/12 to-secondary/12 p-4 shadow-[0_0_32px_rgba(59,130,246,0.12)]">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Total item</span>
            <span>{totalItems}</span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-primary">Grand total</p>
              <p className="mt-2 text-3xl font-black text-foreground text-glow">{formatCurrency(total)}</p>
            </div>
            <div className="text-right text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Cash + online
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <Button className="flex-1" disabled={!items.length} onClick={() => setCheckoutOpen(true)}>
              Checkout
            </Button>
            <Button disabled={!items.length} onClick={clear} variant="outline">
              Reset
            </Button>
          </div>
        </div>
      </div>
    );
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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="space-y-5">
          <Card className="overflow-hidden bg-gradient-to-r from-primary/10 via-transparent to-secondary/10">
            <CardHeader>
              <CardTitle>Product scanner</CardTitle>
              <CardDescription>Gunakan nama atau SKU untuk mempercepat alur kasir dan minim klik.</CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Cari produk, SKU, atau menu favorit"
                value={query}
                onChange={(event) => setQuery(event.target.value.slice(0, 80))}
              />
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const currentItem = items.find((item) => item.productId === product.id);
              const currentQty = currentItem?.qty ?? 0;
              const canAdd = currentQty < product.stock;

              return (
                <Card key={product.id} className="overflow-hidden">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle>{product.name}</CardTitle>
                        <CardDescription>{product.sku}</CardDescription>
                      </div>
                      <span className="rounded-full border border-border/70 bg-background/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                        {product.stock} {product.unit}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Harga</p>
                      <p className="mt-2 text-2xl font-black text-foreground">{formatCurrency(product.price)}</p>
                    </div>
                    <Button
                      className="w-full"
                      disabled={!canAdd || product.stock <= 0}
                      onClick={() => {
                        if (!canAdd) {
                          toast({
                            title: "Stok tercapai",
                            description: `Qty ${product.name} sudah sesuai stok tersedia.`,
                            variant: "error",
                          });
                          return;
                        }

                        addItem({ productId: product.id, name: product.name, price: product.price });
                        toast({ title: "Masuk ke keranjang", description: product.name });
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      {product.stock <= 0 ? "Stok habis" : "Tambah ke keranjang"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <aside className="hidden xl:block">
          <Card className="sticky top-6 p-6">{renderCart()}</Card>
        </aside>

        <div className="no-print fixed bottom-4 left-4 right-4 xl:hidden">
          <Button className="w-full shadow-[0_0_28px_rgba(59,130,246,0.22)]" onClick={() => setMobileCartOpen(true)} size="lg">
            <ShoppingCart className="h-5 w-5" />
            Keranjang ({totalItems}) - {formatCurrency(total)}
          </Button>
        </div>

        <Sheet open={mobileCartOpen} onOpenChange={setMobileCartOpen}>
          <SheetContent onClose={() => setMobileCartOpen(false)}>
            <SheetHeader>
              <SheetTitle>Keranjang transaksi</SheetTitle>
              <SheetDescription>Atur qty dan lanjutkan ke pembayaran.</SheetDescription>
            </SheetHeader>
            <div className="mt-4 flex-1">{renderCart()}</div>
          </SheetContent>
        </Sheet>

        <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
          <DialogContent onClose={() => setCheckoutOpen(false)}>
            <DialogHeader>
              <DialogTitle>Checkout transaksi</DialogTitle>
              <DialogDescription>
                Pilih bayar tunai untuk POS konvensional, atau bayar online via Midtrans untuk payment gateway.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-[1.5rem] border border-border/70 bg-card/70 p-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Total belanja</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                  <span>Preview kembalian tunai</span>
                  <span>{formatCurrency(changePreview)}</span>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-[1.6rem] border border-border/70 bg-card/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/12 text-primary">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Bayar tunai</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        Kasir input nominal bayar, lalu transaksi langsung lunas saat tersimpan.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <label className="text-sm font-medium text-foreground" htmlFor="payment">Nominal bayar</label>
                    <Input
                      id="payment"
                      inputMode="numeric"
                      placeholder="Masukkan nominal"
                      value={payment}
                      onChange={(event) => setPayment(event.target.value.replace(/\D/g, "").slice(0, 10))}
                    />
                  </div>

                  <Button
                    className="mt-4 w-full"
                    disabled={isCashPending || !items.length}
                    onClick={() => {
                      startCashTransition(async () => {
                        const result = await checkoutAction(
                          items.map((item) => ({ productId: item.productId, quantity: item.qty })),
                          payment,
                        );

                        if (!result.success || !result.data) {
                          toast({ title: "Checkout gagal", description: result.error ?? "Data transaksi tidak lengkap", variant: "error" });
                          return;
                        }

                        clear();
                        setPayment("");
                        closeCheckoutPanels();
                        toast({ title: "Transaksi tunai berhasil", description: `Invoice ${result.data.invoiceNumber}` });
                        goToTransactionDetail(result.data.transactionId);
                      });
                    }}
                    type="button"
                  >
                    {isCashPending ? "Menyimpan..." : "Simpan transaksi tunai"}
                  </Button>
                </div>

                <div className="rounded-[1.6rem] border border-secondary/25 bg-secondary/10 p-4 shadow-[0_0_30px_rgba(249,115,22,0.08)]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-secondary/25 bg-secondary/12 text-secondary">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Bayar online via Midtrans</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        App membuat invoice pending, lalu membuka popup Snap untuk QRIS, transfer, e-wallet, dan metode lain.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[1.25rem] border border-border/70 bg-background/65 p-4 text-sm text-muted-foreground">
                    {midtransClientKey
                      ? "Webhook akan memperbarui status transaksi otomatis ketika pembayaran berubah."
                      : "NEXT_PUBLIC_MIDTRANS_CLIENT_KEY belum diisi, jadi tombol online akan tetap terkunci sampai kredensial Midtrans dilengkapi."}
                  </div>

                  <Button
                    className="mt-4 w-full"
                    disabled={isOnlinePending || !items.length || !midtransClientKey}
                    onClick={() => {
                      startOnlineTransition(async () => {
                        const result = await createMidtransPaymentAction(
                          items.map((item) => ({ productId: item.productId, quantity: item.qty })),
                        );

                        if (!result.success || !result.data) {
                          toast({ title: "Checkout online gagal", description: result.error ?? "Sesi pembayaran tidak tersedia", variant: "error" });
                          return;
                        }

                        openMidtransPayment({
                          transactionId: result.data.transactionId,
                          invoiceNumber: result.data.invoiceNumber,
                          snapToken: result.data.snapToken,
                          snapRedirectUrl: result.data.snapRedirectUrl,
                        });
                      });
                    }}
                    type="button"
                    variant="outline"
                  >
                    {isOnlinePending ? "Membuat sesi..." : "Bayar online sekarang"}
                  </Button>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button onClick={() => setCheckoutOpen(false)} type="button" variant="ghost">
                  Tutup
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}