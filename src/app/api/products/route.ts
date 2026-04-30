import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { products } from '@/lib/schema';
import { eq, gte, lte, and } from 'drizzle-orm';

const querySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
  category: z.enum(['rackets', 'bags', 'balls', 'apparel', 'grips', 'shoes']).optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  featured: z.enum(['true', 'false']).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    const whereConditions = [];

    if (query.category) {
      whereConditions.push(eq(products.category, query.category));
    }

    if (query.min_price !== undefined) {
      whereConditions.push(gte(products.priceUsd, query.min_price));
    }

    if (query.max_price !== undefined) {
      whereConditions.push(lte(products.priceUsd, query.max_price));
    }

    if (query.featured === 'true') {
      whereConditions.push(eq(products.featured, true));
    }

    const data = await db
      .select()
      .from(products)
      .where(and(...whereConditions))
      .limit(query.limit)
      .offset(query.offset);

    return NextResponse.json({ products: data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid query parameters', details: error.errors }, { status: 400 });
    }
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}