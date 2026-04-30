CREATE TABLE IF NOT EXISTS "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_email" text NOT NULL,
	"status" "order_status" DEFAULT 'pending',
	"payment_method" "payment_method" NOT NULL,
	"total" real NOT NULL,
	"currency" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"blink_payment_hash" text,
	"stripe_session_id" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid,
	"method" "payment_method" NOT NULL,
	"amount" real NOT NULL,
	"status" "payment_status" DEFAULT 'pending',
	"tx_reference" text,
	"webhook_verified" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"category" "category" NOT NULL,
	"price_sats" integer NOT NULL,
	"price_usd" real NOT NULL,
	"price_mxn" real NOT NULL,
	"stock" integer NOT NULL,
	"image_url" text,
	"description" text,
	"featured" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "products_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
