"use server";

import { updateTag } from "next/cache";

import { CACHE_TAGS } from "@/server/lib/cache";
import { assertRateLimit } from "@/server/lib/rate-limit";
import { requireUser } from "@/server/services/auth-service";
import {
  checkoutCart,
  createMidtransCheckout,
} from "@/server/services/transaction-service";
import {
  checkoutSchema,
  gatewayCheckoutSchema,
} from "@/server/validators/transaction";

export async function checkoutAction(cartItems: unknown, payment: unknown) {
  const parsed = checkoutSchema.safeParse({
    items: cartItems,
    payment,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Checkout tidak valid",
    };
  }

  try {
    const actor = await requireUser();

    await assertRateLimit({
      key: "checkout-cash",
      max: 20,
      windowMs: 60 * 1000,
      segments: [actor.id],
    });

    const result = await checkoutCart(parsed.data, actor);
    updateTag(CACHE_TAGS.transactions);
    updateTag(CACHE_TAGS.dashboard);
    updateTag(CACHE_TAGS.products);
    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Checkout gagal",
    };
  }
}

export async function createMidtransPaymentAction(cartItems: unknown) {
  const parsed = gatewayCheckoutSchema.safeParse({
    items: cartItems,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Checkout online tidak valid",
    };
  }

  try {
    const actor = await requireUser();

    await assertRateLimit({
      key: "checkout-midtrans",
      max: 10,
      windowMs: 60 * 1000,
      segments: [actor.id],
    });

    const result = await createMidtransCheckout(parsed.data, actor);
    updateTag(CACHE_TAGS.transactions);
    updateTag(CACHE_TAGS.dashboard);
    updateTag(CACHE_TAGS.products);
    return { success: true, data: result };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Checkout online gagal",
    };
  }
}