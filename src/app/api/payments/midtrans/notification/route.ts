import { updateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/server/lib/cache";
import { handleMidtransNotification } from "@/server/services/transaction-service";
import { midtransNotificationSchema } from "@/server/validators/payment";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = midtransNotificationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Payload Midtrans tidak valid",
        },
        { status: 400 },
      );
    }

    const transaction = await handleMidtransNotification(parsed.data);
    updateTag(CACHE_TAGS.transactions);
    updateTag(CACHE_TAGS.dashboard);
    updateTag(CACHE_TAGS.products);

    return NextResponse.json({
      success: true,
      invoiceNumber: transaction.invoiceNumber,
      paymentStatus: transaction.paymentStatus,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Gagal memproses notifikasi Midtrans",
      },
      { status: 400 },
    );
  }
}