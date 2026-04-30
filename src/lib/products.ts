import 'server-only';
import { db } from '@/lib/db';
import { products } from '@/lib/schema';
import { eq, gte, lte, and } from 'drizzle-orm';

export interface GetProductsOptions {
  limit?: number;
  offset?: number;
  category?: 'rackets' | 'bags' | 'balls' | 'apparel' | 'grips' | 'shoes';
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
}

export async function getProducts(options: GetProductsOptions = {}) {
  const { limit = 20, offset = 0, category, minPrice, maxPrice, featured } = options;

  const whereConditions = [];

  if (category) {
    whereConditions.push(eq(products.category, category));
  }

  if (minPrice !== undefined) {
    whereConditions.push(gte(products.priceUsd, minPrice));
  }

  if (maxPrice !== undefined) {
    whereConditions.push(lte(products.priceUsd, maxPrice));
  }

  if (featured !== undefined) {
    whereConditions.push(eq(products.featured, featured));
  }

  const data = await db
    .select()
    .from(products)
    .where(and(...whereConditions))
    .limit(limit)
    .offset(offset);

  return data;
}