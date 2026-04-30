'use client';

import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/format';
import { Button } from './button';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ isOpen, onClose, onCheckout }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, total_usd } = useCart();

  return (
    <div
      className={cn(
        'fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white/80 backdrop-blur-md shadow-xl transform transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : 'translate-x-full'
      )}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-heading text-xl font-semibold text-primary">Cart</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-primary">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-gray-500 text-center">Your cart is empty</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center space-x-4 bg-luxury-sand rounded-lg p-3">
                <img src={item.image_url} alt={item.name} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <h3 className="font-medium text-primary">{item.name}</h3>
                  <p className="text-accent font-mono">{formatCurrency(item.price_usd, 'USD')}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 bg-gray-200 rounded text-sm hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 bg-gray-200 rounded text-sm hover:bg-gray-300"
                    >
                      +
                    </button>
                    <button onClick={() => removeItem(item.id)} className="text-red-500 ml-2 hover:text-red-700">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t p-4 space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-primary">Total:</span>
              <span className="font-mono text-accent">{formatCurrency(total_usd(), 'USD')}</span>
            </div>
            <Button onClick={onCheckout} className="w-full bg-accent hover:bg-accent/90">
              Proceed to Checkout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}