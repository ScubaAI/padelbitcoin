'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getProducts } from '@/lib/products';
import { ProductCard } from '@/components/ui/ProductCard';
import { CartDrawer } from '@/components/ui/CartDrawer';
import { CheckoutModal } from '@/components/ui/CheckoutModal';
import { Button } from '@/components/ui/button';
import { createBolt11, createStripeSession } from '@/lib/checkout';
import { useCart } from '@/hooks/useCart';
import { Toaster, toast } from 'sonner';
import { CartItem } from '@/lib/cart/store';

interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  priceSats: number;
  priceUsd: number;
  priceMxn: number;
  stock: number;
  imageUrl: string;
  description: string;
  featured: boolean;
  createdAt: Date;
}

export default function TiendaPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [filters, setFilters] = useState({ category: '', minPrice: 0, maxPrice: 1000 });
  const { items, item_count, total_usd } = useCart();

  useEffect(() => {
    getProducts(filters).then(setProducts);
  }, [filters]);

  const handleCheckout = async (method: 'bolt11' | 'stripe') => {
    // Placeholder - integrate with order creation
    setCheckoutOpen(false);
    toast.success('Checkout initiated!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative h-96 bg-gradient-to-r from-primary to-accent">
        <Image
          src="https://via.placeholder.com/1920x400?text=Tropical+Padel+Luxury"
          alt="Padel court"
          fill
          className="object-cover opacity-50"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h1 className="font-heading text-5xl font-bold mb-4">Premium Padel Gear</h1>
            <p className="font-body text-xl mb-8">Elevate your game with Yucatán-inspired luxury</p>
            <Button className="bg-accent hover:bg-accent/90 text-lg px-8 py-3">
              Shop Now
            </Button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap gap-4 items-center">
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="border rounded px-3 py-2"
            >
              <option value="">All Categories</option>
              <option value="rackets">Rackets</option>
              <option value="bags">Bags</option>
              <option value="balls">Balls</option>
              <option value="apparel">Apparel</option>
              <option value="grips">Grips</option>
              <option value="shoes">Shoes</option>
            </select>
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: Number(e.target.value) }))}
              className="border rounded px-3 py-2 w-24"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="border rounded px-3 py-2 w-24"
            />
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard
                key={product.id}
                id={product.id}
                sku={product.sku}
                name={product.name}
                priceUsd={product.priceUsd}
                priceSats={product.priceSats}
                priceMxn={product.priceMxn}
                stock={product.stock}
                imageUrl={product.imageUrl}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Cart Button */}
      <button
        onClick={() => setCartOpen(true)}
        className="fixed bottom-4 right-4 bg-accent text-white p-4 rounded-full shadow-lg hover:bg-accent/90"
      >
        Cart ({item_count()})
      </button>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={items}
      />

      <Toaster />
    </div>
  );
}