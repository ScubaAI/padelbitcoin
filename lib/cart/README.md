# Cart Store

This module implements a global, persistent cart store using Zustand.

## Features

- **Type-safe**: Uses TypeScript interfaces for CartItem and store.
- **Persistent**: Saves to localStorage using Zustand's persist middleware.
- **SSR-safe**: Handles hydration mismatches with dummy storage on server.
- **Reactive**: Auto-calculates totals and item counts.

## Usage

```typescript
import { useCart } from '@/hooks/useCart';

const { items, addItem, removeItem, updateQuantity, clearCart, total_usd, item_count } = useCart();

// Add item
addItem({
  id: 'product-id',
  sku: 'SKU123',
  name: 'Product Name',
  price_sats: 100000,
  price_usd: 1.00,
  price_mxn: 20.00,
  image_url: 'image.jpg'
});

// Update quantity
updateQuantity('product-id', 2);

// Remove item
removeItem('product-id');

// Get totals
const usdTotal = total_usd();
const itemCount = item_count();
```

## Interface

```typescript
interface CartItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  price_sats: number;
  price_usd: number;
  price_mxn: number;
  image_url: string;
}
```

## Store Actions

- `addItem(item)`: Adds item or increments quantity if exists.
- `removeItem(id)`: Removes item from cart.
- `updateQuantity(id, qty)`: Updates quantity (removes if qty <= 0).
- `clearCart()`: Empties the cart.

## Getters

- `total_sats()`: Total in satoshis.
- `total_usd()`: Total in USD.
- `total_mxn()`: Total in MXN.
- `item_count()`: Total item quantity across cart.

## Persistence

Data persists across browser sessions via localStorage. Storage key: 'cart-storage'.