ALTER TABLE "transactions" ADD COLUMN "payment_method" text DEFAULT 'cash' NOT NULL;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "payment_status" text DEFAULT 'paid' NOT NULL;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "payment_provider" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "gateway_order_id" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "gateway_transaction_id" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "snap_token" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "snap_redirect_url" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "paid_at" timestamp;