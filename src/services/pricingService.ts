import type { CartLineItem } from './cartService';
import { getCartItemCount, getLineTotal } from './cartService';

export interface CouponRule {
  code: string;
  label: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
  active: boolean;
}

export interface ShippingOptionConfig {
  id: 'standard' | 'express';
  name: string;
  price: number | null;
  priceDisplay: string;
  windowNote: string;
  description: string;
  supported: boolean;
}

/**
 * Explicitly configured demonstration promotional rules for Phase 5 frontend preview.
 * Phase 6 backend will become authoritative for coupon eligibility and discount amounts.
 */
export const CONFIGURED_COUPONS: readonly CouponRule[] = [
  {
    code: 'WELCOME10',
    label: '10% Welcome Privilege',
    description: '10% off orders of ₹1,000 or more (up to ₹500). Preview rule.',
    type: 'percentage',
    value: 10,
    minSubtotal: 1000,
    maxDiscount: 500,
    active: true,
  },
  {
    code: 'ATELIER150',
    label: '₹150 Atelier Credit',
    description: 'Flat ₹150 off orders of ₹1,500 or more. Preview rule.',
    type: 'fixed',
    value: 150,
    minSubtotal: 1500,
    active: true,
  },
];

/**
 * Configured shipping methods without fabricated delivery date guarantees.
 * Exact delivery windows will be populated by the verified shipping carrier in Phase 6.
 */
export const CONFIGURED_SHIPPING_METHODS: readonly ShippingOptionConfig[] = [
  {
    id: 'standard',
    name: 'Standard Insured Delivery',
    price: 0,
    priceDisplay: 'Complimentary',
    windowNote: 'Estimated window confirmed via courier partner upon dispatch',
    description: 'Protective keepsake presentation box with tracked insured dispatch.',
    supported: true,
  },
  {
    id: 'express',
    name: 'Express Insured Courier',
    price: 150,
    priceDisplay: '₹150',
    windowNote: 'Priority dispatch window confirmed via courier partner at checkout verification',
    description: 'Prioritized atelier packing and express courier handling.',
    supported: true,
  },
];

export const STORE_TAX_CONFIG = {
  configuredRatePercent: null as number | null,
  displayLabel: 'Included / verified at order creation',
};

export interface CouponValidationResult {
  valid: boolean;
  coupon: CouponRule | null;
  discountAmount: number;
  error?: string;
}

export function validateCouponCode(
  rawCode: string,
  subtotal: number,
  rules: readonly CouponRule[] = CONFIGURED_COUPONS,
): CouponValidationResult {
  const normalized = rawCode.trim().toUpperCase();

  if (!normalized) {
    return {
      valid: false,
      coupon: null,
      discountAmount: 0,
      error: 'Please enter a promotional code.',
    };
  }

  const matched = rules.find((rule) => rule.code.toUpperCase() === normalized);
  if (!matched || !matched.active) {
    return {
      valid: false,
      coupon: null,
      discountAmount: 0,
      error: `Code "${normalized}" is invalid or expired.`,
    };
  }

  if (subtotal < matched.minSubtotal) {
    return {
      valid: false,
      coupon: null,
      discountAmount: 0,
      error: `${matched.code} requires a minimum subtotal of ₹${matched.minSubtotal.toLocaleString('en-IN')}.`,
    };
  }

  let discount =
    matched.type === 'percentage'
      ? Math.round((subtotal * matched.value) / 100)
      : matched.value;

  if (matched.maxDiscount !== undefined) {
    discount = Math.min(discount, matched.maxDiscount);
  }
  discount = Math.max(0, Math.min(discount, subtotal));

  return {
    valid: true,
    coupon: matched,
    discountAmount: discount,
  };
}

export interface OrderPricingInput {
  items: readonly CartLineItem[];
  couponCode?: string | null;
  shippingMethodId?: ShippingOptionConfig['id'] | null;
  includeShipping?: boolean;
}

export interface OrderPricingSummary {
  itemCount: number;
  currency: string;
  subtotal: number;
  discountAmount: number;
  appliedCoupon: CouponRule | null;
  couponWarning: string | null;
  shippingAmount: number | null;
  shippingLabel: string;
  selectedShipping: ShippingOptionConfig | null;
  taxAmount: number | null;
  taxLabel: string;
  total: number;
}

/**
 * Single authoritative frontend pricing engine shared by CartDrawer, CartPage,
 * CheckoutSummary, and OrderReview. Phase 6 backend will recalculate and verify all amounts.
 */
export function calculateOrderPricing({
  items,
  couponCode = null,
  shippingMethodId = null,
  includeShipping = false,
}: OrderPricingInput): OrderPricingSummary {
  const itemCount = getCartItemCount(items);
  const currency = items[0]?.currency ?? '₹';
  const subtotal = items.reduce((sum, item) => sum + getLineTotal(item), 0);

  let appliedCoupon: CouponRule | null = null;
  let discountAmount = 0;
  let couponWarning: string | null = null;

  if (couponCode && items.length > 0) {
    const check = validateCouponCode(couponCode, subtotal);
    if (check.valid && check.coupon) {
      appliedCoupon = check.coupon;
      discountAmount = check.discountAmount;
    } else {
      couponWarning = check.error ?? null;
    }
  }

  const selectedShipping =
    includeShipping && shippingMethodId
      ? CONFIGURED_SHIPPING_METHODS.find(
          (method) => method.id === shippingMethodId && method.supported,
        ) ?? null
      : null;

  const shippingAmount = selectedShipping ? selectedShipping.price : null;
  const shippingLabel = selectedShipping
    ? selectedShipping.price === 0
      ? 'Complimentary'
      : selectedShipping.priceDisplay
    : 'Calculated at checkout';

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount =
    STORE_TAX_CONFIG.configuredRatePercent !== null
      ? Math.round((taxableBase * STORE_TAX_CONFIG.configuredRatePercent) / 100)
      : null;

  const total =
    taxableBase + (shippingAmount ?? 0) + (taxAmount ?? 0);

  return {
    itemCount,
    currency,
    subtotal,
    discountAmount,
    appliedCoupon,
    couponWarning,
    shippingAmount,
    shippingLabel,
    selectedShipping,
    taxAmount,
    taxLabel: STORE_TAX_CONFIG.displayLabel,
    total,
  };
}
