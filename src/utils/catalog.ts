import type { Product } from '../data/products';

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

/**
 * Formats a product price with its currency symbol and locale grouping.
 */
export function formatPrice(price: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency.toUpperCase()] ?? currency;
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(price);
  return `${symbol}${formatted}`;
}

/**
 * Filters catalog items by matching name, crystal type, or description.
 */
export function filterProducts(products: readonly Product[], rawQuery: string): Product[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return [...products];
  }

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(query) ||
      product.crystalType.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query),
  );
}

/**
 * Validates newsletter email input before accepting a client-side subscription.
 */
export function validateNewsletterEmail(rawEmail: string): {
  valid: boolean;
  normalizedEmail: string;
  error: string | null;
} {
  const normalizedEmail = rawEmail.trim();
  if (!normalizedEmail) {
    return {
      valid: false,
      normalizedEmail,
      error: 'Please enter your email address.',
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(normalizedEmail)) {
    return {
      valid: false,
      normalizedEmail,
      error: 'Please enter a valid email address.',
    };
  }

  return {
    valid: true,
    normalizedEmail,
    error: null,
  };
}
