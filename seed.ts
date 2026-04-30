import { db } from './src/lib/db';
import { products } from './src/lib/schema';

const categories = ['rackets', 'bags', 'balls', 'apparel', 'grips', 'shoes'];
const counts = { rackets: 100, bags: 50, balls: 50, apparel: 30, grips: 20, shoes: 30 };

const priceRanges = {
  rackets: { min: 200, max: 500 },
  bags: { min: 50, max: 150 },
  balls: { min: 10, max: 20 },
  apparel: { min: 20, max: 100 },
  grips: { min: 5, max: 15 },
  shoes: { min: 80, max: 200 },
};

const usdToSats = 100000; // fictional rate
const usdToMxn = 20; // fictional rate

async function seed() {
  console.log('Seeding products...');

  const allProducts = [];

  for (const category of categories) {
    const count = counts[category as keyof typeof counts];
    const { min, max } = priceRanges[category as keyof typeof priceRanges];

    for (let i = 1; i <= count; i++) {
      const priceUsd = Math.floor(Math.random() * (max - min + 1)) + min;
      const priceSats = Math.floor(priceUsd * usdToSats);
      const priceMxn = Math.round(priceUsd * usdToMxn * 100) / 100; // round to 2 decimals
      const stock = Math.floor(Math.random() * 101); // 0-100
      const featured = Math.random() < 0.1; // 10% featured

      allProducts.push({
        sku: `${category.toUpperCase()}${i.toString().padStart(3, '0')}`,
        name: `${category.charAt(0).toUpperCase() + category.slice(1)} Model ${i}`,
        category,
        priceSats,
        priceUsd,
        priceMxn,
        stock,
        imageUrl: `https://via.placeholder.com/300?text=${category}+${i}`,
        description: `High-quality ${category} for padel enthusiasts. Model ${i}.`,
        featured,
      });
    }
  }

  await db.insert(products).values(allProducts);
  console.log(`Seeded ${allProducts.length} products.`);
}

seed().catch(console.error);