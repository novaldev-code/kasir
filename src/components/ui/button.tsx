import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-0 active:scale-[0.985]",
  {
    variants: {
      variant: {
        default:
          "bg-neon-button text-primary-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_26px_rgba(59,130,246,0.24),0_16px_36px_rgba(15,23,42,0.18)] hover:brightness-105 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_0_34px_rgba(59,130,246,0.28),0_18px_40px_rgba(15,23,42,0.24)]",
        secondary:
          "border border-border/70 bg-card/80 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-secondary/30 hover:bg-secondary/10 hover:text-secondary-foreground",
        outline:
          "border border-border/70 bg-background/70 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-primary/30 hover:bg-primary/10 hover:text-primary",
        ghost: "text-muted-foreground hover:bg-accent/80 hover:text-foreground",
        destructive:
          "bg-destructive/90 text-destructive-foreground shadow-[0_0_24px_rgba(255,59,59,0.18)] hover:bg-destructive",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 rounded-xl px-3",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={asChild ? undefined : type}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
