"use client";

import type { HTMLAttributes, PropsWithChildren } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

type SheetProps = PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>;

export function Sheet({ open, onOpenChange, children }: SheetProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-md dark:bg-slate-950/72">
      <div className="absolute inset-0" onClick={() => onOpenChange(false)} />
      <div className="absolute inset-y-0 right-0 z-10 w-full max-w-md">{children}</div>
    </div>
  );
}

export function SheetContent({
  className,
  children,
  onClose,
}: HTMLAttributes<HTMLDivElement> & { onClose?: () => void }) {
  return (
    <div className={cn("glass-panel neon-surface relative flex h-full flex-col p-6 shadow-neon", className)}>
      {onClose ? (
        <button
          className="absolute right-4 top-4 rounded-full border border-border/70 bg-background/80 p-2 text-muted-foreground hover:border-primary/30 hover:text-primary"
          onClick={onClose}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
      {children}
    </div>
  );
}

export function SheetHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1 pb-4", className)} {...props} />;
}

export function SheetTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-semibold text-foreground", className)} {...props} />;
}

export function SheetDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}
