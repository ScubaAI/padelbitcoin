export function formatCurrency(amount: number, currency: 'USD' | 'MXN' | 'SATS', locale: string = 'en-US'): string {
  if (currency === 'SATS') {
    return `${amount.toLocaleString(locale)} SATS`;
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatPrice(product: { priceUsd: number; priceSats: number; priceMxn: number }) {
  return {
    usd: formatCurrency(product.priceUsd, 'USD'),
    sats: formatCurrency(product.priceSats, 'SATS'),
    mxn: formatCurrency(product.priceMxn, 'MXN', 'es-MX'),
  };
}