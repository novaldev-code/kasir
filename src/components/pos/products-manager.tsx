"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { useToast } from "@/components/shared/toaster-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { createProductAction, deleteProductAction, updateProductAction } from "@/server/actions/product";
import type { Product } from "@/db/schema";

type ProductFormState = {
  name: string;
  sku: string;
  price: string;
  stock: string;
  unit: string;
};

const emptyForm: ProductFormState = {
  name: "",
  sku: "",
  price: "",
  stock: "",
  unit: "pcs",
};

export function ProductsManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setIsOpen(true);
  }

  function openEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      stock: String(product.stock),
      unit: product.unit,
    });
    setIsOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const payload = {
        name: form.name,
        sku: form.sku,
        price: form.price,
        stock: form.stock,
        unit: form.unit,
      };

      const result =
        editingId === null
          ? await createProductAction(payload)
          : await updateProductAction(editingId, payload);

      if (!result.success) {
        toast({ title: "Gagal menyimpan produk", description: result.error, variant: "error" });
        return;
      }

      toast({
        title: editingId === null ? "Produk ditambahkan" : "Produk diperbarui",
        description: `${payload.name} sudah tersimpan.`,
      });
      setIsOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tambah produk
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Harga</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-muted-foreground">Unit {product.unit}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell>{formatCurrency(product.price)}</TableCell>
                  <TableCell>
                    {product.stock} {product.unit}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(product.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button onClick={() => openEdit(product)} size="sm" variant="outline">
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Button>
                      <Button
                        onClick={() => {
                          const confirmed = window.confirm(`Hapus produk ${product.name}?`);
                          if (!confirmed) {
                            return;
                          }

                          startTransition(async () => {
                            const result = await deleteProductAction(product.id);
                            if (!result.success) {
                              toast({
                                title: "Gagal menghapus produk",
                                description: result.error,
                                variant: "error",
                              });
                              return;
                            }

                            toast({ title: "Produk dihapus", description: product.name });
                            router.refresh();
                          });
                        }}
                        size="sm"
                        variant="destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent onClose={() => setIsOpen(false)}>
          <DialogHeader>
            <DialogTitle>{editingId === null ? "Tambah produk" : "Edit produk"}</DialogTitle>
            <DialogDescription>
              Simpan data produk agar langsung siap dipakai di halaman kasir.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name">Nama</Label>
              <Input id="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Harga</Label>
                <Input id="price" inputMode="numeric" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stok</Label>
                <Input id="stock" inputMode="numeric" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={() => setIsOpen(false)} type="button" variant="ghost">
                Batal
              </Button>
              <Button disabled={isPending} type="submit">
                {isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
