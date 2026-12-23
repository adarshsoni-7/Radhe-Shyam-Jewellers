import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PRODUCTS } from '../data/products';
import { buildCartItemPayload } from '../utils/cartAdapter';
import { parseAppRoute, getCartPath, getCheckoutPath, getOrderConfirmationPath } from '../utils/router';
import {
  addItemToCart,
  buildLineItemId,
  CART_STORAGE_KEY,
  getCartItemCount,
  loadCartFromStorage,
  removeItemFromCart,
  saveCartToStorage,
  updateItemQuantity,
  updateItemVariant,
  type StorageLike,
} from './cartService';
import { calculateOrderPricing, validateCouponCode } from './pricingService';
import {
  checkDeliveryPinServiceability,
  DEFAULT_CHECKOUT_FORM,
  validateCheckoutForm,
  validateIndianMobile,
} from './checkoutService';
import { createCheckoutIdempotencyKey, initiateSecurePayment } from './paymentService';
import { fetchVerifiedOrder } from './orderService';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test('router parses /cart, /checkout, and /order-confirmation/:orderId cleanly', () => {
  assert.deepEqual(parseAppRoute(getCartPath()), { page: 'cart' });
  assert.deepEqual(parseAppRoute(getCheckoutPath()), { page: 'checkout' });
  assert.deepEqual(parseAppRoute(getOrderConfirmationPath('SR-2026-001')), {
    page: 'order-confirmation',
    orderId: 'SR-2026-001',
  });
});

test('cartService separates same product with different variants and updates quantities accurately', () => {
  const lotus = FEATURED_PRODUCTS[0]; // Heirloom Lotus Crystal Necklace
  const variant18 = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-18', 'clasp-style': 'clasp-barrel' },
    1,
  );
  const variant20 = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-20', 'clasp-style': 'clasp-hook' },
    2,
  );

  assert.equal(variant18.ok, true);
  assert.equal(variant20.ok, true);
  if (!variant18.ok || !variant20.ok) return;

  const r1 = addItemToCart([], variant18.payload, FEATURED_PRODUCTS);
  assert.equal(r1.ok, true);
  assert.equal(r1.items.length, 1);

  const r2 = addItemToCart(r1.items, variant20.payload, FEATURED_PRODUCTS);
  assert.equal(r2.ok, true);
  assert.equal(r2.items.length, 2, 'Different variants must remain distinct line items');
  assert.equal(getCartItemCount(r2.items), 3);

  // Quantity floor (cannot go below 1) and ceiling (cannot exceed maxQuantity)
  const clampedLow = updateItemQuantity(r2.items, r2.items[0].lineId, 0);
  assert.equal(clampedLow[0].quantity, 1);

  const clampedHigh = updateItemQuantity(r2.items, r2.items[0].lineId, 999);
  assert.equal(clampedHigh[0].quantity, lotus.maxQuantity);

  // Variant update recomputes unit price from catalog
  const switched = updateItemVariant(
    r2.items,
    r2.items[0].lineId,
    'chain-length',
    'len-20',
    FEATURED_PRODUCTS,
  );
  assert.equal(switched.ok, true);
  assert.equal(switched.items[0].unitPrice, lotus.price + 120);

  // Explicit removal
  const removed = removeItemFromCart(r2.items, r2.items[0].lineId);
  assert.equal(removed.length, 1);
  assert.equal(getCartItemCount(removed), 2);
});

test('cartService safely persists and restores valid cart items while discarding corrupt or unavailable data', () => {
  const storage = createMemoryStorage();
  const aurelia = FEATURED_PRODUCTS[1];
  const built = buildCartItemPayload(aurelia, { 'chain-length': 'len-18' }, 2);
  assert.equal(built.ok, true);
  if (!built.ok) return;

  const added = addItemToCart([], built.payload, FEATURED_PRODUCTS);
  saveCartToStorage(storage, { items: added.items, couponCode: 'WELCOME10' });

  const restored = loadCartFromStorage(storage, FEATURED_PRODUCTS);
  assert.equal(restored.items.length, 1);
  assert.equal(restored.items[0].quantity, 2);
  assert.equal(restored.items[0].unitPrice, aurelia.price + 60);
  assert.equal(restored.couponCode, 'WELCOME10');

  // Corrupt JSON fails safely to empty cart
  storage.setItem(CART_STORAGE_KEY, '{not-valid-json');
  const corrupt = loadCartFromStorage(storage, FEATURED_PRODUCTS);
  assert.deepEqual(corrupt, { items: [], couponCode: null });

  // Tampered unitPrice or nonexistent product is sanitized against live catalog
  storage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      items: [
        { ...added.items[0], unitPrice: 1 },
        { lineId: 'fake', productId: 'does-not-exist', quantity: 1, selectedVariants: [] },
      ],
      couponCode: null,
    }),
  );
  const sanitized = loadCartFromStorage(storage, FEATURED_PRODUCTS);
  assert.equal(sanitized.items.length, 1);
  assert.equal(sanitized.items[0].unitPrice, aurelia.price + 60);
});

test('pricingService computes subtotal, configured coupons, shipping, and rejects fake coupons', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const built = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-18', 'clasp-style': 'clasp-barrel' },
    2,
  );
  assert.equal(built.ok, true);
  if (!built.ok) return;

  const { items } = addItemToCart([], built.payload, FEATURED_PRODUCTS);

  const invalidCoupon = validateCouponCode('FAKEFREE99', 2580);
  assert.equal(invalidCoupon.valid, false);
  assert.equal(invalidCoupon.discountAmount, 0);

  const validCoupon = validateCouponCode('welcome10', 2580);
  assert.equal(validCoupon.valid, true);
  assert.equal(validCoupon.discountAmount, 258);

  const checkoutTotals = calculateOrderPricing({
    items,
    couponCode: 'WELCOME10',
    shippingMethodId: 'express',
    includeShipping: true,
  });

  assert.equal(checkoutTotals.subtotal, 2580);
  assert.equal(checkoutTotals.discountAmount, 258);
  assert.equal(checkoutTotals.shippingAmount, 150);
  assert.equal(checkoutTotals.total, 2580 - 258 + 150);
});

test('checkoutService validates contact, Indian mobile, PIN code, and never fabricates city/state', () => {
  const emptyCheck = validateCheckoutForm(DEFAULT_CHECKOUT_FORM);
  assert.equal(emptyCheck.valid, false);
  assert.ok(emptyCheck.errors['contact.email']);
  assert.ok(emptyCheck.errors['address.pinCode']);

  assert.equal(validateIndianMobile('9876543210').valid, true);
  assert.equal(validateIndianMobile('+91 98765-43210').valid, true);
  assert.equal(validateIndianMobile('12345').valid, false);

  const pinPending = checkDeliveryPinServiceability('400001');
  assert.equal(pinPending.validFormat, true);
  assert.equal(pinPending.status, 'pending-integration');
  assert.equal(pinPending.serviceable, null);

  const validForm = {
    contact: {
      fullName: 'Ananya Sharma',
      email: 'ananya@example.com',
      mobile: '9876543210',
    },
    address: {
      fullName: 'Ananya Sharma',
      mobile: '9876543210',
      pinCode: '400001',
      houseBuilding: '14B, Marine View',
      streetLocality: 'Colaba Causeway',
      landmark: '',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
    },
    shippingMethodId: 'standard' as const,
    paymentMethodId: 'upi' as const,
  };
  assert.equal(validateCheckoutForm(validForm).valid, true);
});

test('paymentService and orderService never fake payment success or unverified orders', async () => {
  const key = createCheckoutIdempotencyKey();
  assert.match(key, /^sr_chk_/);

  const payment = await initiateSecurePayment({
    idempotencyKey: key,
    items: [],
    checkout: DEFAULT_CHECKOUT_FORM,
    estimatedPricing: calculateOrderPricing({ items: [] }),
  });
  assert.equal(payment.ok, false);
  assert.equal(payment.status, 'integration-pending');

  const order = await fetchVerifiedOrder('SR-TEST-123');
  assert.equal(order.status, 'integration-pending');

  // Verify buildLineItemId determinism regardless of input order
  const idA = buildLineItemId('p1', [
    { groupId: 'b', optionId: '2' },
    { groupId: 'a', optionId: '1' },
  ]);
  const idB = buildLineItemId('p1', [
    { groupId: 'a', optionId: '1' },
    { groupId: 'b', optionId: '2' },
  ]);
  assert.equal(idA, idB);
});
