import type { CartLineItem } from './cartService';
import type { CheckoutFormData } from './checkoutService';
import type { OrderPricingSummary } from './pricingService';

export type PaymentMethodId = 'upi' | 'credit-card' | 'debit-card' | 'net-banking' | 'cod';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  supported: boolean;
  providerHandled: boolean;
}

/**
 * Payment method catalog prepared for Phase 6 PCI-compliant gateway integration.
 * No card numbers, CVVs, UPI PINs, or banking credentials are ever collected by this frontend.
 */
export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodOption[] = [
  {
    id: 'upi',
    label: 'UPI',
    subtitle: 'Instant payment via verified UPI apps through our secure payment gateway.',
    supported: true,
    providerHandled: true,
  },
  {
    id: 'credit-card',
    label: 'Credit Card',
    subtitle: 'Visa, Mastercard, and RuPay handled directly on the PCI-compliant provider screen.',
    supported: true,
    providerHandled: true,
  },
  {
    id: 'debit-card',
    label: 'Debit Card',
    subtitle: 'Secure 3-D Secure card authentication handled by our payment partner.',
    supported: true,
    providerHandled: true,
  },
  {
    id: 'net-banking',
    label: 'Net Banking',
    subtitle: 'Direct bank authorization through supported Indian banking partners.',
    supported: true,
    providerHandled: true,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    subtitle: 'Availability confirmed by PIN serviceability once live shipping activates.',
    supported: true,
    providerHandled: false,
  },
];

export interface SecurePaymentRequest {
  idempotencyKey: string;
  items: readonly CartLineItem[];
  checkout: CheckoutFormData;
  estimatedPricing: OrderPricingSummary;
}

export interface SecurePaymentResult {
  ok: false;
  status: 'integration-pending';
  idempotencyKey: string;
  message: string;
  nextStepNote: string;
}

export function createCheckoutIdempotencyKey(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `sr_chk_${Date.now().toString(36)}_${randomPart}`;
}

/**
 * Phase 6 Payment Provider Adapter Boundary.
 * In Phase 5 (frontend development mode), no real payment is processed and no fake
 * successful order is ever returned.
 */
export async function initiateSecurePayment(
  request: SecurePaymentRequest,
): Promise<SecurePaymentResult> {
  return {
    ok: false,
    status: 'integration-pending',
    idempotencyKey: request.idempotencyKey,
    message:
      'Secure payment processing is not yet active in development mode. Your cart and validated details are ready for Phase 6 backend payment integration.',
    nextStepNote:
      'No payment has been charged and no order has been created. When Phase 6 launches, the server will revalidate prices, inventory, coupons, and taxes before handing off to our PCI-compliant payment provider.',
  };
}
