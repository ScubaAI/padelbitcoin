import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import Stripe from 'stripe';
import { db } from '@/lib/db';
import { orders, products } from '@/lib/schema';
import { inArray } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const requestSchema = z.object({
  orderId: z.string().uuid(),
  line_items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ),
  success_url: z.string().url(),
  cancel_url: z.string().url(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, line_items, success_url, cancel_url } = requestSchema.parse(body);

    // Verify order
    const order = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order.length || order[0].status !== 'pending') {
      return NextResponse.json({ error: 'Invalid or non-pending order' }, { status: 400 });
    }

    const productIds = line_items.map(item => item.productId);

    // Fetch products
    const fetchedProducts = await db
      .select()
      .from(products)
      .where(inArray(products.id, productIds));

    if (fetchedProducts.length !== productIds.length) {
      return NextResponse.json({ error: 'Invalid products' }, { status: 400 });
    }

    // Calculate total from line_items
    let total = 0;
    const stripeLineItems = line_items.map(item => {
      const product = fetchedProducts.find(p => p.id === item.productId)!;
      total += product.priceUsd * item.quantity;
      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
          },
          unit_amount: Math.round(product.priceUsd * 100), // cents
        },
        quantity: item.quantity,
      };
    });

    // Validate total matches order
    if (Math.abs(total - order[0].total) > 0.01) {
      return NextResponse.json({ error: 'Total mismatch' }, { status: 400 });
    }

    // Create Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: stripeLineItems,
      mode: 'payment',
      success_url,
      cancel_url,
      metadata: {
        order_id: orderId,
      },
    });

    // Update order with session_id and payment_method
    await db.update(orders).set({ stripeSessionId: session.id, paymentMethod: 'stripe' }).where(eq(orders.id, orderId));

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Error creating Stripe session:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}