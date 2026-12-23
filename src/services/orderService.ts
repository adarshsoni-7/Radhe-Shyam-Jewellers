import type { CartLineItem } from './cartService';
import type { DeliveryAddressData } from './checkoutService';
import { fetchPersistedOrderById } from './firestoreOrderService';
import type { OrderLifecycleStatus, OrderPaymentStatus } from './phase6Validation';

export interface VerifiedOrderRecord {
  orderId: string;
  orderNumber?: string;
  orderStatus?: OrderLifecycleStatus;
  paymentStatus: OrderPaymentStatus;
  orderDateIso: string;
  items: readonly CartLineItem[];
  deliveryAddress: DeliveryAddressData;
  shippingMethodName: string;
  paymentMethodLabel: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number | null;
  totalAmount: number;
  currency: string;
  deliveryNote: string;
}

export type OrderLookupResult =
  | {
      status: 'verified';
      order: VerifiedOrderRecord;
    }
  | {
      status: 'auth-required';
      orderId: string;
      message: string;
    }
  | {
      status: 'integration-pending';
      orderId: string;
      message: string;
    }
  | {
      status: 'not-found';
      orderId: string;
      message: string;
    };

/**
 * Phase 6 Verified Order Lookup.
 * Reads real persisted orders from Firestore and never fabricates unverified confirmations.
 */
export async function fetchVerifiedOrder(orderId: string): Promise<OrderLookupResult> {
  const normalizedId = orderId.trim();
  if (!normalizedId) {
    return {
      status: 'not-found',
      orderId: '',
      message: 'No order reference was provided.',
    };
  }

  if (typeof window === 'undefined') {
    return {
      status: 'integration-pending',
      orderId: normalizedId,
      message: 'Order verification requires an active browser session.',
    };
  }

  const lookup = await fetchPersistedOrderById(normalizedId);

  if (lookup.status === 'auth-required') {
    return {
      status: 'auth-required',
      orderId: normalizedId,
      message:
        'Please sign in with the Google account used to place this order so we can verify and display your private order receipt.',
    };
  }

  if (lookup.status === 'found') {
    return {
      status: 'verified',
      order: lookup.order,
    };
  }

  return {
    status: 'not-found',
    orderId: normalizedId,
    message:
      'We could not locate a verified order matching this reference on your signed-in account.',
  };
}
