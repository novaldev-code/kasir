import { createHash } from "node:crypto";

import { env } from "@/lib/env";
import type { PaymentStatus } from "@/types";
import type { MidtransNotificationInput } from "@/server/validators/payment";

const MIDTRANS_SANDBOX_API = "https://app.sandbox.midtrans.com";
const MIDTRANS_PRODUCTION_API = "https://app.midtrans.com";

function getMidtransBaseUrl() {
  return env.MIDTRANS_IS_PRODUCTION ? MIDTRANS_PRODUCTION_API : MIDTRANS_SANDBOX_API;
}

function getServerKey() {
  if (!env.MIDTRANS_SERVER_KEY) {
    throw new Error("MIDTRANS_SERVER_KEY belum diisi. Tambahkan kredensial Midtrans di file .env terlebih dahulu.");
  }

  return env.MIDTRANS_SERVER_KEY;
}

function getAuthorizationHeaderValue(serverKey: string) {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

export function isMidtransEnabled() {
  return Boolean(env.MIDTRANS_SERVER_KEY);
}

export async function createMidtransSnapTransaction(input: {
  orderId: string;
  grossAmount: number;
  customer: {
    firstName: string;
    email: string;
  };
  items: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
}) {
  const serverKey = getServerKey();
  const response = await fetch(`${getMidtransBaseUrl()}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: getAuthorizationHeaderValue(serverKey),
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.grossAmount,
      },
      item_details: input.items,
      customer_details: {
        first_name: input.customer.firstName,
        email: input.customer.email,
      },
      credit_card: {
        secure: true,
      },
    }),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as
    | { token?: string; redirect_url?: string; error_messages?: string[] }
    | null;

  if (!response.ok || !payload?.token || !payload.redirect_url) {
    const detail = payload?.error_messages?.join(" ") || `HTTP ${response.status}`;
    throw new Error(`Midtrans gagal membuat sesi pembayaran. ${detail}`.trim());
  }

  return {
    token: payload.token,
    redirectUrl: payload.redirect_url,
  };
}

export function verifyMidtransSignature(payload: Pick<MidtransNotificationInput, "order_id" | "status_code" | "gross_amount" | "signature_key">) {
  if (!env.MIDTRANS_SERVER_KEY) {
    return false;
  }

  const expectedSignature = createHash("sha512")
    .update(`${payload.order_id}${payload.status_code}${payload.gross_amount}${env.MIDTRANS_SERVER_KEY}`)
    .digest("hex");

  return expectedSignature === payload.signature_key;
}

export function mapMidtransTransactionStatus(payload: Pick<MidtransNotificationInput, "transaction_status" | "fraud_status">): PaymentStatus {
  switch (payload.transaction_status) {
    case "capture":
      return payload.fraud_status === "challenge" ? "challenge" : "paid";
    case "settlement":
      return "paid";
    case "pending":
      return "pending";
    case "deny":
      return "failed";
    case "cancel":
      return "cancelled";
    case "expire":
      return "expired";
    case "refund":
    case "partial_refund":
      return "refunded";
    default:
      return "failed";
  }
}