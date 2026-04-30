'use client';

import { useState, useEffect } from 'react';

export function usePaymentStatus(orderId: string) {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}/status`);
        if (res.ok) {
          const data = await res.json();
          setStatus(data.status);
          setError(null);
        } else {
          setError('Failed to fetch status');
        }
      } catch (err) {
        setError('Network error');
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  return { status, error };
}