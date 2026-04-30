import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { orders, payments, orderItems, products } from '@/lib/schema';
import { eq, and, sql } from 'drizzle-orm';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { payment_hash, event } = body;

    if (event !== 'invoice.settled' || !payment_hash) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
    }

    // Find order by blink_payment_hash
    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.blinkPaymentHash, payment_hash))
      .limit(1);

    if (!order.length) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const orderId = order[0].id;

    // Use transaction for order update and stock reduction
    await db.transaction(async (tx) => {
      // Update order status to paid
      await tx.update(orders).set({ status: 'paid' }).where(eq(orders.id, orderId));

      // Update or create payment record
      const existingPayment = await tx
        .select()
        .from(payments)
        .where(and(eq(payments.orderId, orderId), eq(payments.method, 'lightning')))
        .limit(1);

      if (existingPayment.length) {
        await tx
          .update(payments)
          .set({ status: 'confirmed', webhookVerified: true })
          .where(eq(payments.id, existingPayment[0].id));
      } else {
        // If no payment record, create one (fallback)
        await tx.insert(payments).values({
          orderId,
          method: 'lightning',
          amount: order[0].total,
          status: 'confirmed',
          webhookVerified: true,
        });
      }

      // Reduce stock
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      for (const item of items) {
        await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error handling Blink webhook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}