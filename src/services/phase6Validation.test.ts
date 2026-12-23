import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PRODUCTS } from '../data/products';
import { buildCartItemPayload } from '../utils/cartAdapter';
import { getAccountPath, getAdminPath, parseAppRoute } from '../utils/router';
import { addItemToCart } from './cartService';
import {
  buildInitialUserProfilePayload,
  buildOrderNumber,
  canCustomerCancelOrder,
  generateSafeRecordId,
  isBootstrappedAdminEmail,
  isTerminalOrderStatus,
  mergeGuestAndRemoteCart,
  sanitizeDocId,
  toFirestoreCartDocId,
  VALID_ID_REGEX,
  validateProfileUpdateInput,
  validateSavedAddressInput,
} from './phase6Validation';

test('router parses /account and /admin routes accurately', () => {
  assert.deepEqual(parseAppRoute(getAccountPath()), { page: 'account' });
  assert.deepEqual(parseAppRoute(getAdminPath()), { page: 'admin' });
});

test('bootstrapped admin check enforces both exact email and emailVerified === true', () => {
  assert.equal(isBootstrappedAdminEmail('laxmigawalani@gmail.com', true), true);
  assert.equal(isBootstrappedAdminEmail('LAXMIGAWALANI@GMAIL.COM', true), true);
  assert.equal(isBootstrappedAdminEmail('laxmigawalani@gmail.com', false), false);
  assert.equal(isBootstrappedAdminEmail('laxmigawalani@gmail.com', undefined), false);
  assert.equal(isBootstrappedAdminEmail('customer@example.com', true), false);
});

test('Firestore document ID sanitization strictly matches ^[a-zA-Z0-9_-]{1,128}$', () => {
  const cartDocId = toFirestoreCartDocId('product-001::chain-length=len-18&clasp-style=clasp-barrel');
  assert.match(cartDocId, VALID_ID_REGEX);
  assert.equal(
    cartDocId,
    toFirestoreCartDocId('product-001::chain-length=len-18&clasp-style=clasp-barrel'),
  );

  const longInput = 'a'.repeat(300) + '::invalid/chars?foo=bar';
  const sanitized = sanitizeDocId(longInput);
  assert.ok(sanitized.length <= 128);
  assert.match(sanitized, VALID_ID_REGEX);

  const generated = generateSafeRecordId('ord');
  assert.match(generated, VALID_ID_REGEX);
  assert.ok(generated.startsWith('ord_'));
});

test('guest-to-authenticated cart merge combines matching variants and preserves distinct variants', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const aurelia = FEATURED_PRODUCTS[1];

  const lotus18 = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-18', 'clasp-style': 'clasp-barrel' },
    2,
  );
  const lotus20 = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-20', 'clasp-style': 'clasp-barrel' },
    1,
  );
  const aurelia16 = buildCartItemPayload(aurelia, { 'chain-length': 'len-16' }, 1);

  assert.equal(lotus18.ok && lotus20.ok && aurelia16.ok, true);
  if (!lotus18.ok || !lotus20.ok || !aurelia16.ok) return;

  const remoteItems = addItemToCart([], lotus18.payload, FEATURED_PRODUCTS).items;
  const guestStep1 = addItemToCart([], { ...lotus18.payload, quantity: 3 }, FEATURED_PRODUCTS).items;
  const guestItems = addItemToCart(guestStep1, aurelia16.payload, FEATURED_PRODUCTS).items;

  const merged = mergeGuestAndRemoteCart(guestItems, remoteItems, FEATURED_PRODUCTS);
  assert.equal(merged.length, 2);
  const mergedLotus = merged.find((item) => item.productId === lotus.id);
  const mergedAurelia = merged.find((item) => item.productId === aurelia.id);
  assert.equal(mergedLotus?.quantity, 5);
  assert.equal(mergedAurelia?.quantity, 1);

  // Clamps to maxQuantity on merge overflow
  const overflowGuest = addItemToCart([], { ...lotus18.payload, quantity: 8 }, FEATURED_PRODUCTS).items;
  const clamped = mergeGuestAndRemoteCart(overflowGuest, remoteItems, FEATURED_PRODUCTS);
  assert.equal(clamped[0].quantity, lotus.maxQuantity);
});

test('profile and saved address validators enforce blueprint field bounds and Indian PIN rules', () => {
  assert.equal(validateProfileUpdateInput({ fullName: 'A', phone: '' }).valid, false);
  assert.equal(validateProfileUpdateInput({ fullName: 'Meera Patel', phone: '123' }).valid, false);
  assert.equal(
    validateProfileUpdateInput({ fullName: 'Meera Patel', phone: '9876543210' }).valid,
    true,
  );

  const badAddr = validateSavedAddressInput({
    label: 'Home',
    fullName: 'Meera Patel',
    mobile: '9876543210',
    pinCode: '000123',
    houseBuilding: '12B',
    streetLocality: 'MG Road',
    landmark: '',
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
    isDefault: true,
  });
  assert.equal(badAddr.valid, false);

  const goodAddr = validateSavedAddressInput({
    label: 'Home',
    fullName: 'Meera Patel',
    mobile: '9876543210',
    pinCode: '302001',
    houseBuilding: '12B, Johari Enclave',
    streetLocality: 'MI Road',
    landmark: 'Near Panch Batti',
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
    isDefault: true,
  });
  assert.equal(goodAddr.valid, true);
  assert.equal(goodAddr.sanitized?.pinCode, '302001');
});

test('order lifecycle helpers enforce terminal locks and pending-only customer cancellation', () => {
  assert.equal(canCustomerCancelOrder('pending'), true);
  assert.equal(canCustomerCancelOrder('confirmed'), false);
  assert.equal(canCustomerCancelOrder('shipped'), false);
  assert.equal(canCustomerCancelOrder('delivered'), false);

  assert.equal(isTerminalOrderStatus('delivered'), true);
  assert.equal(isTerminalOrderStatus('cancelled'), true);
  assert.equal(isTerminalOrderStatus('returned'), true);
  assert.equal(isTerminalOrderStatus('processing'), false);

  assert.match(buildOrderNumber(), /^SR-\d{6}-[A-Z0-9]{5}$/);
});

test('initial user profile payload normalizes email casing and guarantees non-empty fullName', () => {
  const fromBlankName = buildInitialUserProfilePayload({
    uid: 'B1Q70Is1n4RX7vvj6F3amzkLQr73',
    email: '  SoniAdarsh487@Gmail.COM ',
    displayName: '   ',
    photoURL: null,
  });
  assert.equal(fromBlankName.email, 'soniadarsh487@gmail.com');
  assert.equal(fromBlankName.fullName, 'soniadarsh487');
  assert.equal(fromBlankName.role, 'customer');
  assert.equal(fromBlankName.phone, '');
  assert.equal(fromBlankName.photoUrl, '');

  const fromDisplayName = buildInitialUserProfilePayload({
    uid: 'B1Q70Is1n4RX7vvj6F3amzkLQr73',
    email: 'soniadarsh487@gmail.com',
    displayName: 'Adarsh Soni',
    photoURL: 'https://lh3.googleusercontent.com/a/example',
  });
  assert.equal(fromDisplayName.fullName, 'Adarsh Soni');
  assert.equal(fromDisplayName.photoUrl, 'https://lh3.googleusercontent.com/a/example');
});
