import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { orders, products, orderItems } from '@/lib/schema';
import { inArray } from 'drizzle-orm';

const requestSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ).min(1),
  customer_email: z.string().email().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, customer_email } = requestSchema.parse(body);

    const productIds = items.map(item => item.productId);

    // Fetch products with stock check in transaction
    const result = await db.transaction(async (tx) => {
      const fetchedProducts = await tx
        .select()
        .from(products)
        .where(inArray(products.id, productIds));

      if (fetchedProducts.length !== productIds.length) {
        throw new Error('Invalid products');
      }

      // Check stock and calculate totals
      let totalSats = 0;
      let totalUsd = 0;
      let totalMxn = 0;

      for (const item of items) {
        const product = fetchedProducts.find(p => p.id === item.productId)!;
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }
        totalSats += product.priceSats * item.quantity;
        totalUsd += product.priceUsd * item.quantity;
        totalMxn += product.priceMxn * item.quantity;
      }

      // Generate order reference
      const orderReference = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Create order
      const [order] = await tx
        .insert(orders)
        .values({
          customerEmail: customer_email,
          status: 'pending',
          paymentMethod: 'pending', // Will be updated on checkout
          total: totalUsd, // Store USD as primary total
          currency: 'usd',
        })
        .returning();

      // Create order items
      const orderItemsData = items.map(item => {
        const product = fetchedProducts.find(p => p.id === item.productId)!;
        return {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          priceUsd: product.priceUsd,
          priceSats: product.priceSats,
          priceMxn: product.priceMxn,
        };
      });
      await tx.insert(orderItems).values(orderItemsData);

      return {
        orderId: order.id,
        orderReference,
        totalSats,
        totalUsd,
        totalMxn,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}