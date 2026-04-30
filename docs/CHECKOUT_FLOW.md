# Checkout Flow Documentation

## Overview
Secure, server-side validated checkout flow for the padel e-commerce platform. All pricing and stock validation happens on the server to prevent manipulation.

## Architecture

### Order Creation (`/api/orders`)
- **Input**: `{ items: [{ productId, quantity }], customer_email? }`
- **Validation**: Zod schema, stock checks, price calculations
- **Process**:
  - Fetch products from DB
  - Verify sufficient stock for each item
  - Calculate totals server-side (SATS, USD, MXN)
  - Create order record with status 'pending'
  - Store order items in `order_items` table
  - Generate unique order reference
- **Output**: `{ orderId, orderReference, totalSats, totalUsd, totalMxn }`

### Payment Initiation
- **Lightning (Bolt11)**: `/api/checkout/bolt11` accepts `{ orderId }`, fetches order totals, creates Blink invoice
- **Stripe**: `/api/checkout/stripe` accepts `{ orderId, line_items }`, validates totals match, creates checkout session

### Webhook Handling
- **Idempotent**: Handles retries safely, checks for existing payments
- **Stock Reduction**: On successful payment, decrements `products.stock` for each item
- **Status Updates**: Updates `orders.status` to 'paid', `payments.status` to 'confirmed'

## Security Features
- **Server-Side Validation**: No client-side amounts trusted
- **Stock Checks**: Atomic transactions prevent overselling
- **Webhook Verification**: Signature checks for Stripe, hash matching for Blink
- **Error Handling**: Comprehensive validation and user feedback

## Client Flow
1. User adds items to cart (Zustand store, localStorage persistence)
2. On checkout: `createOrder(cartItems)` → get `orderId`
3. Choose payment: `createBolt11(orderId)` or `createStripeSession(orderId, lineItems)`
4. Payment completion via webhooks or polling (`usePaymentStatus`)
5. Stock updated, order marked paid

## Database Schema
- `orders`: id, customer_email, status, payment_method, total, currency, blink_payment_hash, stripe_session_id
- `order_items`: id, orderId, productId, quantity, priceUsd, priceSats, priceMxn
- `payments`: id, orderId, method, amount, status, tx_reference, webhook_verified
- `products`: stock field updated on successful payment

## UI Components
- `CheckoutModal`: Shows order reference, payment options, QR code, status polling
- Premium aesthetic: Clean typography, tropical luxury colors, smooth animations

## Error Scenarios
- Insufficient stock: Order creation fails
- Total mismatch: Stripe validation error
- Payment failure: Webhook not received, fallback to polling
- Network issues: Retry logic in client functions