import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PRODUCTS } from '../data/products';
import { filterProducts, formatPrice, validateNewsletterEmail } from './catalog';

test('formatPrice formats currency and Indian digit grouping cleanly', () => {
  assert.equal(formatPrice(1290, '₹'), '₹1,290');
  assert.equal(formatPrice(1290, 'INR'), '₹1,290');
  assert.equal(formatPrice(690, '₹'), '₹690');
});

test('filterProducts matches by name and crystal type case-insensitively', () => {
  assert.equal(filterProducts(FEATURED_PRODUCTS, '').length, FEATURED_PRODUCTS.length);
  const lotus = filterProducts(FEATURED_PRODUCTS, 'lotus');
  assert.equal(lotus.length, 1);
  assert.equal(lotus[0].slug, 'heirloom-lotus-crystal-necklace');

  const onyx = filterProducts(FEATURED_PRODUCTS, 'ONYX');
  assert.equal(onyx.length, 1);
  assert.equal(onyx[0].slug, 'noir-faceted-crystal-pendant');

  const none = filterProducts(FEATURED_PRODUCTS, 'diamond-ring');
  assert.equal(none.length, 0);
});

test('validateNewsletterEmail rejects empty and malformed addresses and accepts valid ones', () => {
  assert.deepEqual(validateNewsletterEmail('   '), {
    valid: false,
    normalizedEmail: '',
    error: 'Please enter your email address.',
  });

  assert.deepEqual(validateNewsletterEmail('invalid-email'), {
    valid: false,
    normalizedEmail: 'invalid-email',
    error: 'Please enter a valid email address.',
  });

  assert.deepEqual(validateNewsletterEmail('  guest@example.com '), {
    valid: true,
    normalizedEmail: 'guest@example.com',
    error: null,
  });
});
