'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { createOrder, createBolt11, createStripeSession } from '@/lib/checkout';
import { CartItem } from '@/lib/cart/store';
import { usePaymentStatus } from '@/lib/usePaymentStatus';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
}

export function CheckoutModal({ isOpen, onClose, cartItems }: CheckoutModalProps) {
  const [orderData, setOrderData] = useState<{ orderId: string; orderReference: string; totalSats: number; totalUsd: number; totalMxn: number } | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'bolt11' | 'stripe' | null>(null);
  const [bolt11Data, setBolt11Data] = useState<{ invoice: string; payment_hash: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);

  const orderStatus = usePaymentStatus(orderData?.orderId || '');

  useEffect(() => {
    if (isOpen && cartItems.length > 0 && !orderCreated) {
      const createOrderAsync = async () => {
        setLoading(true);
        try {
          const data = await createOrder(cartItems.map(item => ({ productId: item.id, quantity: item.quantity })));
          setOrderData(data);
          setOrderCreated(true);
        } catch (error) {
          console.error('Failed to create order:', error);
        }
        setLoading(false);
      };
      createOrderAsync();
    }
  }, [isOpen, cartItems, orderCreated]);

  const handleBolt11 = async () => {
    if (!orderData) return;
    setLoading(true);
    try {
      const data = await createBolt11(orderData.orderId);
      setBolt11Data(data);
      setSelectedMethod('bolt11');
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handleStripe = async () => {
    if (!orderData) return;
    setLoading(true);
    try {
      const data = await createStripeSession(
        orderData.orderId,
        cartItems.map(item => ({ productId: item.id, quantity: item.quantity })),
        '/success',
        '/tienda'
      );
      window.location.href = data.url;
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="font-heading text-2xl font-semibold text-primary">Checkout</h2>
          {orderData && (
            <p className="text-sm text-gray-600 font-mono">Order: {orderData.orderReference}</p>
          )}
          <button onClick={onClose} className="text-gray-500 hover:text-primary text-xl">
            ✕
          </button>
        </div>

        {!orderCreated ? (
          <div className="p-6 text-center">
            <p>Creating order...</p>
          </div>
        ) : (
          <div className="flex">
            {/* BTC Side */}
            <div className="flex-1 p-6 border-r">
              <h3 className="font-heading text-xl mb-4 text-primary">Pay with Bitcoin Lightning</h3>
              <p className="text-gray-600 mb-4">Instant payment via Lightning Network</p>
              {!bolt11Data ? (
                <Button onClick={handleBolt11} disabled={loading} className="w-full bg-court-green hover:bg-court-green/90">
                  {loading ? 'Generating...' : 'Generate Invoice'}
                </Button>
              ) : (
                <div className="text-center">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(bolt11Data.invoice)}`} alt="QR Code" className="mx-auto mb-4" />
                  <p className="text-sm text-gray-500 mb-2">Scan QR or copy invoice</p>
                  <button onClick={() => navigator.clipboard.writeText(bolt11Data.invoice)} className="text-accent underline">
                    Copy Invoice
                  </button>
                  {orderStatus.status === 'paid' && <p className="text-court-green mt-2">Payment Confirmed!</p>}
                </div>
              )}
            </div>

            {/* Stripe Side */}
            <div className="flex-1 p-6">
              <h3 className="font-heading text-xl mb-4 text-primary">Pay with Card</h3>
              <p className="text-gray-600 mb-4">Secure payment via Stripe</p>
              <Button onClick={handleStripe} disabled={loading} className="w-full bg-accent hover:bg-accent/90">
                {loading ? 'Redirecting...' : 'Pay with Card'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}