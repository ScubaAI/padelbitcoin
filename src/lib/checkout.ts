export async function createOrder(
  items: { productId: string; quantity: number }[],
  customerEmail?: string
) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, customer_email: customerEmail }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create order');
  }
  return res.json();
}

export async function createBolt11(orderId: string) {
  const res = await fetch('/api/checkout/bolt11', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create Bolt11');
  }
  return res.json();
}

export async function createStripeSession(
  orderId: string,
  lineItems: { productId: string; quantity: number }[],
  successUrl: string,
  cancelUrl: string
) {
  const res = await fetch('/api/checkout/stripe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, line_items: lineItems, success_url: successUrl, cancel_url: cancelUrl }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create Stripe session');
  }
  return res.json();
}