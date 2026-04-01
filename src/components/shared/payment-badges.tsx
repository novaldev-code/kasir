import { Badge } from "@/components/ui/badge";
import {
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  paymentStatusToneMap,
} from "@/lib/payment";
import { cn } from "@/lib/utils";
import type { PaymentMethod, PaymentStatus } from "@/types";

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  return (
    <Badge className="border border-border/70 bg-background/75 text-foreground">
      {getPaymentMethodLabel(method)}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge className={cn("border", paymentStatusToneMap[status])}>
      {getPaymentStatusLabel(status)}
    </Badge>
  );
}