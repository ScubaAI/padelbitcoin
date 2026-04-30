import { pgTable, uuid, text, integer, boolean, timestamp, pgEnum, real } from 'drizzle-orm/pg-core';

// Enums
const categoryEnum = pgEnum('category', ['rackets', 'bags', 'balls', 'apparel', 'grips', 'shoes']);
const orderStatusEnum = pgEnum('order_status', ['pending', 'paid', 'fulfilled']);
const paymentMethodEnum = pgEnum('payment_method', ['lightning', 'stripe']);
const paymentStatusEnum = pgEnum('payment_status', ['pending', 'completed', 'failed']);

// Products table
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  sku: text('sku').unique().notNull(),
  name: text('name').notNull(),
  category: categoryEnum('category').notNull(),
  priceSats: integer('price_sats').notNull(),
  priceUsd: real('price_usd').notNull(),
  priceMxn: real('price_mxn').notNull(),
  stock: integer('stock').notNull(),
  imageUrl: text('image_url'),
  description: text('description'),
  featured: boolean('featured').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Orders table
export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  customerEmail: text('customer_email').notNull(),
  status: orderStatusEnum('status').default('pending'),
  paymentMethod: paymentMethodEnum('payment_method').notNull(),
  total: real('total').notNull(),
  currency: text('currency').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  blinkPaymentHash: text('blink_payment_hash'),
  stripeSessionId: text('stripe_session_id'),
});

// Payments table
export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id),
  method: paymentMethodEnum('method').notNull(),
  amount: real('amount').notNull(),
  status: paymentStatusEnum('status').default('pending'),
  txReference: text('tx_reference'),
  webhookVerified: boolean('webhook_verified').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Order items table
export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  quantity: integer('quantity').notNull(),
  priceUsd: real('price_usd').notNull(),
  priceSats: integer('price_sats').notNull(),
  priceMxn: real('price_mxn').notNull(),
});