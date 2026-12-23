import type { Product } from '../data/products';
import {
  addItemToCart,
  buildLineItemId,
  type CartLineItem,
} from './cartService';
import {
  validateDeliveryAddress,
  type DeliveryAddressData,
} from './checkoutService';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'laxmigawalani@gmail.com';

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
export const PIN_CODE_REGEX = /^[1-9][0-9]{5}$/;

export type OrderLifecycleStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type OrderPaymentStatus =
  | 'pending-gateway'
  | 'cod-confirmed'
  | 'verified'
  | 'refunded';

export const ORDER_STATUS_OPTIONS: readonly OrderLifecycleStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
];

export const TERMINAL_ORDER_STATUSES: readonly OrderLifecycleStatus[] = [
  'delivered',
  'cancelled',
  'returned',
];

export const ORDER_STATUS_LABELS: Record<OrderLifecycleStatus, string> = {
  pending: 'Pending Payment / Review',
  confirmed: 'Confirmed',
  processing: 'Preparing in Atelier',
  shipped: 'Shipped (Insured)',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const PAYMENT_STATUS_LABELS: Record<OrderPaymentStatus, string> = {
  'pending-gateway': 'Awaiting Online Payment Authorization',
  'cod-confirmed': 'Confirmed (Cash on Delivery)',
  verified: 'Payment Verified',
  refunded: 'Refunded',
};

export function isBootstrappedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
): boolean {
  if (!email || emailVerified !== true) return false;
  return email.trim().toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
}

export function truncateField(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

/**
 * Guarantees a Firestore-safe document ID matching ^[a-zA-Z0-9_-]{1,128}$
 * per firebase-blueprint.json and firestore.rules isValidId().
 */
export function sanitizeDocId(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/::/g, '__')
    .replace(/[=&/.\s]+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .replace(/_+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '');

  const fallback = cleaned || `doc_${Date.now().toString(36)}`;
  return fallback.slice(0, 128);
}

/**
 * Converts a CartLineItem.lineId (e.g. "product-001::chain-length=len-18&clasp-style=clasp-barrel")
 * into a deterministic Firestore-safe cart document ID.
 */
export function toFirestoreCartDocId(lineId: string): string {
  return sanitizeDocId(lineId);
}

export function buildInventoryVariantKey(productId: string): string {
  return sanitizeDocId(productId);
}

export function generateSafeRecordId(prefix: string): string {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return sanitizeDocId(`${prefix}_${Date.now().toString(36)}_${randomSuffix}`);
}

export function buildOrderNumber(date = new Date()): string {
  const year = date.getUTCFullYear().toString().slice(-2);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `SR-${year}${month}${day}-${suffix}`;
}

export function isTerminalOrderStatus(status: OrderLifecycleStatus): boolean {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function canCustomerCancelOrder(status: OrderLifecycleStatus): boolean {
  return status === 'pending';
}

export interface SanitizedProfileUpdate {
  fullName: string;
  phone: string;
}

export function validateProfileUpdateInput(input: {
  fullName: string;
  phone: string;
}): { valid: boolean; sanitized?: SanitizedProfileUpdate; error?: string } {
  const fullName = truncateField(input.fullName, 120);
  const phone = truncateField(input.phone, 24);

  if (fullName.length < 2) {
    return { valid: false, error: 'Please enter your full name (at least 2 characters).' };
  }

  if (phone.length > 0) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      return { valid: false, error: 'Please enter a valid 10-digit mobile number or leave it blank.' };
    }
  }

  return {
    valid: true,
    sanitized: { fullName, phone },
  };
}

export interface InitialUserProfilePayload {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  photoUrl: string;
  role: 'customer';
}

export function buildInitialUserProfilePayload(input: {
  uid: string;
  email: string | null | undefined;
  displayName: string | null | undefined;
  photoURL: string | null | undefined;
}): InitialUserProfilePayload {
  const email = truncateField((input.email ?? '').trim().toLowerCase(), 254);
  const rawName = (input.displayName ?? '').trim();
  const emailLocal = email.includes('@') ? email.split('@')[0].trim() : '';
  const fullName = truncateField(rawName || emailLocal || 'Valued Guest', 120) || 'Valued Guest';
  const photoUrl = truncateField(input.photoURL ?? '', 500);

  return {
    uid: input.uid,
    email,
    fullName,
    phone: '',
    photoUrl,
    role: 'customer',
  };
}

export interface SavedAddressInput extends DeliveryAddressData {
  id?: string;
  label: string;
  isDefault: boolean;
}

export const INDIAN_STATES: readonly string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export function validateSavedAddressInput(input: SavedAddressInput): {
  valid: boolean;
  error?: string;
  sanitized?: {
    label: string;
    fullName: string;
    mobile: string;
    pinCode: string;
    houseBuilding: string;
    streetLocality: string;
    landmark: string;
    city: string;
    state: string;
    country: string;
    isDefault: boolean;
  };
} {
  const addressErrors = validateDeliveryAddress(input);
  const firstError = Object.values(addressErrors).find(Boolean);
  if (firstError) {
    return {
      valid: false,
      error: firstError,
    };
  }

  const label = truncateField(input.label || 'Home', 40);
  if (label.length < 1) {
    return { valid: false, error: 'Please provide a short label such as Home or Office.' };
  }

  return {
    valid: true,
    sanitized: {
      label,
      fullName: truncateField(input.fullName, 120),
      mobile: truncateField(input.mobile, 20),
      pinCode: truncateField(input.pinCode, 6),
      houseBuilding: truncateField(input.houseBuilding, 180),
      streetLocality: truncateField(input.streetLocality, 180),
      landmark: truncateField(input.landmark, 160),
      city: truncateField(input.city, 80),
      state: truncateField(input.state, 80),
      country: truncateField(input.country || 'India', 60),
      isDefault: Boolean(input.isDefault),
    },
  };
}

/**
 * Pure guest-to-authenticated cart merge.
 * Starts from authenticated remote items, then merges every valid guest item against the live catalog
 * so quantities combine cleanly and stay bounded by product maxQuantity.
 */
export function mergeGuestAndRemoteCart(
  guestItems: readonly CartLineItem[],
  remoteItems: readonly CartLineItem[],
  catalog: readonly Product[],
): CartLineItem[] {
  let merged: CartLineItem[] = [];

  for (const item of remoteItems) {
    const res = addItemToCart(
      merged,
      {
        productId: item.productId,
        productSlug: item.productSlug,
        productName: item.productName,
        productImage: item.productImage,
        unitPrice: item.unitPrice,
        currency: item.currency,
        quantity: item.quantity,
        selectedVariants: item.selectedVariants,
      },
      catalog,
    );
    if (res.ok) {
      merged = res.items;
    }
  }

  for (const item of guestItems) {
    const canonicalLineId = buildLineItemId(item.productId, item.selectedVariants);
    const alreadyExactSame = merged.find((existing) => existing.lineId === canonicalLineId);
    if (alreadyExactSame && alreadyExactSame.quantity >= alreadyExactSame.maxQuantity) {
      continue;
    }
    const res = addItemToCart(
      merged,
      {
        productId: item.productId,
        productSlug: item.productSlug,
        productName: item.productName,
        productImage: item.productImage,
        unitPrice: item.unitPrice,
        currency: item.currency,
        quantity: item.quantity,
        selectedVariants: item.selectedVariants,
      },
      catalog,
    );
    if (res.ok) {
      merged = res.items;
    }
  }

  return merged;
}
