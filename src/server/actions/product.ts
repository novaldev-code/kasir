"use server";

import { updateTag } from "next/cache";

import { CACHE_TAGS } from "@/server/lib/cache";
import { assertRateLimit } from "@/server/lib/rate-limit";
import { requireAdminUser } from "@/server/services/auth-service";
import {
  createProductEntry,
  deleteProductEntry,
  updateProductEntry,
} from "@/server/services/product-service";
import { productSchema } from "@/server/validators/product";

export async function createProductAction(input: unknown) {
  const actor = await requireAdminUser();
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Produk tidak valid",
    };
  }

  try {
    await assertRateLimit({
      key: "product:create",
      max: 20,
      windowMs: 5 * 60 * 1000,
      segments: [actor.id],
    });

    const product = await createProductEntry(parsed.data);
    updateTag(CACHE_TAGS.products);
    updateTag(CACHE_TAGS.dashboard);
    return { success: true, product };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal membuat produk",
    };
  }
}

export async function updateProductAction(id: number, input: unknown) {
  const actor = await requireAdminUser();
  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Produk tidak valid",
    };
  }

  try {
    await assertRateLimit({
      key: "product:update",
      max: 30,
      windowMs: 5 * 60 * 1000,
      segments: [actor.id, id],
    });

    const product = await updateProductEntry(id, parsed.data);
    updateTag(CACHE_TAGS.products);
    updateTag(CACHE_TAGS.dashboard);
    return { success: true, product };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal memperbarui produk",
    };
  }
}

export async function deleteProductAction(id: number) {
  const actor = await requireAdminUser();

  try {
    await assertRateLimit({
      key: "product:delete",
      max: 15,
      windowMs: 5 * 60 * 1000,
      segments: [actor.id, id],
    });

    await deleteProductEntry(id);
    updateTag(CACHE_TAGS.products);
    updateTag(CACHE_TAGS.dashboard);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Gagal menghapus produk",
    };
  }
}
