import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { FEATURED_PRODUCTS } from '../data/products';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { computeEffectivePricing, type SelectedVariantsMap } from '../utils/pdp';
import type { CartLineItem } from './cartService';
import type { CheckoutFormData, ContactInformationData, DeliveryAddressData } from './checkoutService';
import { recordAuditEvent } from './firestoreAuditService';
import { PAYMENT_METHOD_OPTIONS, type PaymentMethodId } from './paymentService';
import {
  buildInventoryVariantKey,
  buildOrderNumber,
  canCustomerCancelOrder,
  generateSafeRecordId,
  truncateField,
  type OrderLifecycleStatus,
  type OrderPaymentStatus,
} from './phase6Validation';
import { calculateOrderPricing, type ShippingOptionConfig } from './pricingService';

export interface PersistedOrderRecord {
  orderId: string;
  orderNumber: string;
  userId: string;
  idempotencyKey: string;
  orderStatus: OrderLifecycleStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethodId: PaymentMethodId;
  paymentMethodLabel: string;
  shippingMethodId: ShippingOptionConfig['id'];
  shippingMethodName: string;
  contact: ContactInformationData;
  deliveryAddress: DeliveryAddressData;
  items: readonly CartLineItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  shippingAmount: number;
  taxAmount: number | null;
  totalAmount: number;
  currency: string;
  deliveryNote: string;
  orderDateIso: string;
  updatedAtIso?: string;
}

export interface CreateOrderResult {
  ok: boolean;
  order?: PersistedOrderRecord;
  error?: string;
}

function timestampToIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    return (value as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapOrderSnapshot(id: string, data: Record<string, unknown>): PersistedOrderRecord {
  const rawContact = (data.contact ?? {}) as Record<string, unknown>;
  const rawAddress = (data.deliveryAddress ?? {}) as Record<string, unknown>;
  const rawItems = Array.isArray(data.items) ? (data.items as CartLineItem[]) : [];

  return {
    orderId: String(data.orderId ?? id),
    orderNumber: String(data.orderNumber ?? id),
    userId: String(data.userId ?? ''),
    idempotencyKey: String(data.idempotencyKey ?? ''),
    orderStatus: (data.orderStatus as OrderLifecycleStatus) ?? 'pending',
    paymentStatus: (data.paymentStatus as OrderPaymentStatus) ?? 'pending-gateway',
    paymentMethodId: (data.paymentMethodId as PaymentMethodId) ?? 'cod',
    paymentMethodLabel: String(data.paymentMethodLabel ?? 'Cash on Delivery'),
    shippingMethodId: data.shippingMethodId === 'express' ? 'express' : 'standard',
    shippingMethodName: String(data.shippingMethodName ?? 'Standard Insured Delivery'),
    contact: {
      fullName: String(rawContact.fullName ?? ''),
      email: String(rawContact.email ?? ''),
      mobile: String(rawContact.mobile ?? ''),
    },
    deliveryAddress: {
      fullName: String(rawAddress.fullName ?? ''),
      mobile: String(rawAddress.mobile ?? ''),
      pinCode: String(rawAddress.pinCode ?? ''),
      houseBuilding: String(rawAddress.houseBuilding ?? ''),
      streetLocality: String(rawAddress.streetLocality ?? ''),
      landmark: String(rawAddress.landmark ?? ''),
      city: String(rawAddress.city ?? ''),
      state: String(rawAddress.state ?? ''),
      country: String(rawAddress.country ?? 'India'),
    },
    items: rawItems,
    itemCount: Number(data.itemCount ?? rawItems.reduce((sum, item) => sum + item.quantity, 0)),
    subtotal: Number(data.subtotal ?? 0),
    discountAmount: Number(data.discountAmount ?? 0),
    couponCode: typeof data.couponCode === 'string' && data.couponCode ? data.couponCode : null,
    shippingAmount: Number(data.shippingAmount ?? 0),
    taxAmount: typeof data.taxAmount === 'number' ? data.taxAmount : null,
    totalAmount: Number(data.totalAmount ?? 0),
    currency: String(data.currency ?? '₹'),
    deliveryNote: String(data.deliveryNote ?? ''),
    orderDateIso: timestampToIso(data.createdAt),
    updatedAtIso: timestampToIso(data.updatedAt),
  };
}

/**
 * Revalidates cart line items against authoritative catalog pricing, checks & deducts
 * live Firestore inventory atomically inside a transaction, and writes an immutable order snapshot.
 */
export async function createPersistedOrder(input: {
  user: User;
  items: readonly CartLineItem[];
  checkout: CheckoutFormData;
  couponCode: string | null;
  idempotencyKey: string;
}): Promise<CreateOrderResult> {
  if (!input.user.emailVerified) {
    return {
      ok: false,
      error: 'Please sign in with a verified Google account to place an order.',
    };
  }

  if (input.items.length === 0) {
    return { ok: false, error: 'Your shopping bag is empty.' };
  }

  // Revalidate every item against authoritative catalog prices before writing
  const validatedItems: CartLineItem[] = [];
  const qtyByProductId = new Map<string, number>();

  for (const item of input.items) {
    const product = FEATURED_PRODUCTS.find((p) => p.id === item.productId);
    if (!product || product.availability === 'out-of-stock') {
      return {
        ok: false,
        error: `${item.productName} is no longer available for purchase.`,
      };
    }

    const variantsMap: SelectedVariantsMap = {};
    for (const v of item.selectedVariants) {
      variantsMap[v.groupId] = v.optionId;
    }
    const effective = computeEffectivePricing(product, variantsMap);
    const safeQty = Math.max(1, Math.min(product.maxQuantity, Math.floor(item.quantity)));

    validatedItems.push({
      ...item,
      productName: product.name,
      unitPrice: effective.unitPrice,
      currency: product.currency,
      quantity: safeQty,
      maxQuantity: product.maxQuantity,
    });

    qtyByProductId.set(product.id, (qtyByProductId.get(product.id) ?? 0) + safeQty);
  }

  const authoritativePricing = calculateOrderPricing({
    items: validatedItems,
    couponCode: input.couponCode,
    shippingMethodId: input.checkout.shippingMethodId,
    includeShipping: true,
  });

  const paymentOption = PAYMENT_METHOD_OPTIONS.find(
    (opt) => opt.id === input.checkout.paymentMethodId,
  );
  const isCod = input.checkout.paymentMethodId === 'cod';
  const orderId = generateSafeRecordId('ord');
  const orderNumber = buildOrderNumber();

  const orderStatus: OrderLifecycleStatus = isCod ? 'confirmed' : 'pending';
  const paymentStatus: OrderPaymentStatus = isCod ? 'cod-confirmed' : 'pending-gateway';
  const shippingAmount = authoritativePricing.shippingAmount ?? 0;
  const deliveryNote = isCod
    ? 'Cash on Delivery order confirmed. Our atelier team will inspect, pack, and dispatch your piece with insured courier tracking.'
    : 'Order reserved in our atelier. Online payment authorization link will be shared via your verified email before dispatch—no card or UPI details were collected here.';

  const orderPayload = {
    orderId,
    orderNumber,
    userId: input.user.uid,
    idempotencyKey: truncateField(input.idempotencyKey, 128),
    orderStatus,
    paymentStatus,
    paymentMethodId: input.checkout.paymentMethodId,
    paymentMethodLabel: truncateField(paymentOption?.label ?? input.checkout.paymentMethodId, 80),
    shippingMethodId: input.checkout.shippingMethodId,
    shippingMethodName: truncateField(
      authoritativePricing.selectedShipping?.name ?? 'Standard Insured Delivery',
      120,
    ),
    contact: {
      fullName: truncateField(input.checkout.contact.fullName, 120),
      email: truncateField(input.checkout.contact.email, 254),
      mobile: truncateField(input.checkout.contact.mobile, 20),
    },
    deliveryAddress: {
      fullName: truncateField(input.checkout.address.fullName, 120),
      mobile: truncateField(input.checkout.address.mobile, 20),
      pinCode: truncateField(input.checkout.address.pinCode, 6),
      houseBuilding: truncateField(input.checkout.address.houseBuilding, 180),
      streetLocality: truncateField(input.checkout.address.streetLocality, 180),
      landmark: truncateField(input.checkout.address.landmark, 160),
      city: truncateField(input.checkout.address.city, 80),
      state: truncateField(input.checkout.address.state, 80),
      country: truncateField(input.checkout.address.country || 'India', 60),
    },
    items: validatedItems.map((item) => ({
      lineId: item.lineId,
      productId: item.productId,
      productSlug: item.productSlug,
      productName: item.productName,
      crystalType: item.crystalType,
      productImage: item.productImage,
      selectedVariants: [...item.selectedVariants],
      unitPrice: item.unitPrice,
      currency: item.currency,
      quantity: item.quantity,
      maxQuantity: item.maxQuantity,
    })),
    itemCount: authoritativePricing.itemCount,
    subtotal: authoritativePricing.subtotal,
    discountAmount: authoritativePricing.discountAmount,
    couponCode: authoritativePricing.appliedCoupon?.code ?? null,
    shippingAmount,
    taxAmount: authoritativePricing.taxAmount,
    totalAmount: authoritativePricing.total,
    currency: authoritativePricing.currency,
    deliveryNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const orderPath = `orders/${orderId}`;
  try {
    await runTransaction(db, async (tx) => {
      // Read inventory records first (Firestore requires all reads before writes in transactions)
      const inventoryUpdates: Array<{
        ref: ReturnType<typeof doc>;
        nextQuantity: number;
      }> = [];

      for (const [productId, requestedQty] of qtyByProductId.entries()) {
        const variantKey = buildInventoryVariantKey(productId);
        const invRef = doc(db, 'inventory', variantKey);
        const invSnap = await tx.get(invRef);
        if (invSnap.exists()) {
          const currentAvailable = Number(invSnap.data().availableQuantity ?? 0);
          if (currentAvailable < requestedQty) {
            const productName = String(invSnap.data().productName ?? productId);
            throw new Error(
              `STOCK_INSUFFICIENT:${productName} currently has only ${currentAvailable} left in our atelier.`,
            );
          }
          inventoryUpdates.push({
            ref: invRef,
            nextQuantity: currentAvailable - requestedQty,
          });
        }
      }

      // Write order + atomic inventory deductions together
      tx.set(doc(db, 'orders', orderId), orderPayload);

      for (const invUpdate of inventoryUpdates) {
        tx.update(invUpdate.ref, {
          availableQuantity: invUpdate.nextQuantity,
          lastOrderId: orderId,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('STOCK_INSUFFICIENT:')) {
      return {
        ok: false,
        error: error.message.replace('STOCK_INSUFFICIENT:', ''),
      };
    }
    handleFirestoreError(error, OperationType.CREATE, orderPath);
  }

  await recordAuditEvent({
    actorUid: input.user.uid,
    actorEmail: input.user.email ?? '',
    action: 'ORDER_CREATED',
    targetCollection: 'orders',
    targetId: orderId,
    summary: `Placed order ${orderNumber} (${authoritativePricing.itemCount} items, ${authoritativePricing.currency}${authoritativePricing.total}, ${paymentStatus}).`,
  });

  return {
    ok: true,
    order: mapOrderSnapshot(orderId, {
      ...orderPayload,
      createdAt: null,
      updatedAt: null,
    }),
  };
}

export async function fetchPersistedOrderById(
  orderId: string,
): Promise<{ status: 'found'; order: PersistedOrderRecord } | { status: 'not-found' | 'auth-required' }> {
  if (!auth.currentUser) {
    return { status: 'auth-required' };
  }

  const normalized = orderId.trim();
  if (!normalized || !/^[a-zA-Z0-9_-]{1,128}$/.test(normalized)) {
    return { status: 'not-found' };
  }

  const path = `orders/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'orders', normalized));
    if (!snap.exists()) {
      return { status: 'not-found' };
    }
    return {
      status: 'found',
      order: mapOrderSnapshot(snap.id, snap.data()),
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      return { status: 'not-found' };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Fetches authenticated customer's own orders using a scoped where('userId', '==', uid)
 * query (matching firestore.rules Pillar 8) and sorts descending in memory to avoid
 * requiring custom Firestore composite indexes.
 */
export async function listCustomerOrders(uid: string): Promise<PersistedOrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => mapOrderSnapshot(docSnap.id, docSnap.data()))
      .sort((a, b) => b.orderDateIso.localeCompare(a.orderDateIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllOrdersForAdmin(): Promise<PersistedOrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapOrderSnapshot(docSnap.id, docSnap.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelCustomerPendingOrder(
  order: PersistedOrderRecord,
  actor: { uid: string; email: string },
): Promise<{ ok: boolean; error?: string }> {
  if (!canCustomerCancelOrder(order.orderStatus)) {
    return {
      ok: false,
      error: 'Only pending orders can be cancelled directly. Please contact our atelier concierge for assistance.',
    };
  }

  const path = `orders/${order.orderId}`;
  try {
    await updateDoc(doc(db, 'orders', order.orderId), {
      orderStatus: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  await recordAuditEvent({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'ORDER_CANCELLED',
    targetCollection: 'orders',
    targetId: order.orderId,
    summary: `Customer cancelled pending order ${order.orderNumber}.`,
  });

  return { ok: true };
}

export async function updateOrderStatusAsAdmin(input: {
  orderId: string;
  orderNumber: string;
  orderStatus: OrderLifecycleStatus;
  paymentStatus: OrderPaymentStatus;
  deliveryNote: string;
  actor: { uid: string; email: string };
}): Promise<void> {
  const path = `orders/${input.orderId}`;
  try {
    await updateDoc(doc(db, 'orders', input.orderId), {
      orderStatus: input.orderStatus,
      paymentStatus: input.paymentStatus,
      deliveryNote: truncateField(input.deliveryNote || 'Updated by atelier team.', 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  await recordAuditEvent({
    actorUid: input.actor.uid,
    actorEmail: input.actor.email,
    action: 'ORDER_STATUS_UPDATED',
    targetCollection: 'orders',
    targetId: input.orderId,
    summary: `Updated ${input.orderNumber} to status "${input.orderStatus}" (payment: "${input.paymentStatus}").`,
  });
}
