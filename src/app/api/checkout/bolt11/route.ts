import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { GraphQLClient, gql } from 'graphql-request';
import { db } from '@/lib/db';
import { orders, payments } from '@/lib/schema';
import { eq } from 'drizzle-orm';

const client = new GraphQLClient('https://api.blink.sv/graphql', {
  headers: {
    'X-API-SECRET': process.env.BLINK_API_KEY!,
  },
});

const requestSchema = z.object({
  orderId: z.string().uuid(),
});

const LN_INVOICE_CREATE = gql`
  mutation LnInvoiceCreate($input: LnInvoiceCreateInput!) {
    lnInvoiceCreate(input: $input) {
      invoice {
        paymentHash
        paymentRequest
        satoshis
      }
    }
  }
`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId } = requestSchema.parse(body);

    // Verify order exists and is pending
    const order = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order.length || order[0].status !== 'pending') {
      return NextResponse.json({ error: 'Invalid or non-pending order' }, { status: 400 });
    }

    const orderData = order[0];
    // Assume total is in sats for now, but since total is real in USD, need to convert
    // For simplicity, since we have total_usd, but Bolt11 needs sats
    // In orders schema, total is real, currency string
    // For Lightning, we need sats amount
    // Perhaps store total_sats in orders, or calculate from items
    // For now, assume total is in USD, convert to sats using rate
    const usdToSats = 100000; // placeholder rate
    const amountSats = Math.round(orderData.total * usdToSats);

    // Create invoice
    const variables = {
      input: {
        amountMsats: amountSats * 1000,
        memo: `Order ${orderId}`,
        walletId: process.env.BLINK_WALLET_ID!,
      },
    };

    const data = await client.request(LN_INVOICE_CREATE, variables);
    const { paymentHash, paymentRequest, satoshis } = data.lnInvoiceCreate.invoice;

    // Update order with payment_hash and payment_method
    await db.update(orders).set({ blinkPaymentHash: paymentHash, paymentMethod: 'lightning' }).where(eq(orders.id, orderId));

    // Create payment record
    await db.insert(payments).values({
      orderId,
      method: 'lightning',
      amount: orderData.total, // USD amount
      status: 'pending',
      txReference: paymentHash,
    });

    return NextResponse.json({
      invoice: paymentRequest,
      payment_hash: paymentHash,
      amount_sats: satoshis,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 });
    }
    console.error('Error creating Bolt11 invoice:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}