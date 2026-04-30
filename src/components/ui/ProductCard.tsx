import Image from 'next/image';
import { Button } from './button';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/hooks/useCart';
import { toast } from 'sonner';

interface ProductCardProps {
  id: string;
  sku: string;
  name: string;
  priceUsd: number;
  priceSats: number;
  priceMxn: number;
  stock: number;
  imageUrl: string;
}

export function ProductCard({ id, sku, name, priceUsd, priceSats, priceMxn, stock, imageUrl }: ProductCardProps) {
  const { addItem } = useCart();
  const prices = formatPrice({ priceUsd, priceSats, priceMxn });
  const isOutOfStock = stock <= 0;

  const handleAddToCart = () => {
    addItem({ id, sku, name, price_sats: priceSats, price_usd: priceUsd, price_mxn: priceMxn, image_url: imageUrl });
    toast.success('Added to cart!');
  };

  return (
    <div className="group bg-luxury-sand rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={imageUrl}
          alt={name}
          fill
          className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R+IRjWjBqO6O2mhP//Z"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-heading text-lg font-semibold text-primary mb-2">{name}</h3>
        <div className="space-y-1">
          <p className="text-accent font-mono font-semibold">{prices.usd}</p>
          <p className="text-sm text-gray-600 font-mono">{prices.sats}</p>
          <p className="text-sm text-gray-600 font-mono">{prices.mxn}</p>
        </div>
        <Button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full mt-4 bg-accent hover:bg-accent/90 disabled:bg-gray-400"
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </div>
    </div>
  );
}