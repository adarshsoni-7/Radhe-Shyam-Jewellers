import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PRODUCTS } from '../data/products';
import { buildCartItemPayload } from './cartAdapter';
import {
  buildProductJsonLd,
  clampQuantity,
  computeEffectivePricing,
  getDefaultVariantSelections,
  getProductBySlug,
  getRelatedProducts,
  validateIndianPinCode,
  validateVariantSelections,
} from './pdp';
import { getProductPath, parseAppRoute } from './router';

test('parseAppRoute resolves home, dynamic product slugs, and invalid paths', () => {
  assert.deepEqual(parseAppRoute('/'), { page: 'home' });
  assert.deepEqual(parseAppRoute('/products/heirloom-lotus-crystal-necklace'), {
    page: 'product',
    slug: 'heirloom-lotus-crystal-necklace',
  });
  assert.deepEqual(parseAppRoute('/unknown/page'), {
    page: 'not-found',
    path: '/unknown/page',
  });
  assert.equal(
    getProductPath('noir-faceted-crystal-pendant'),
    '/products/noir-faceted-crystal-pendant',
  );
});

test('getProductBySlug finds existing products and returns null for unknown slugs', () => {
  const lotus = getProductBySlug(FEATURED_PRODUCTS, 'heirloom-lotus-crystal-necklace');
  assert.ok(lotus);
  assert.equal(lotus.name, 'Heirloom Lotus Crystal Necklace');

  assert.equal(getProductBySlug(FEATURED_PRODUCTS, 'does-not-exist'), null);
});

test('computeEffectivePricing applies variant price adjustments and calculates real discounts only', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const basePricing = computeEffectivePricing(lotus, {
    'chain-length': 'len-18',
    'clasp-style': 'clasp-barrel',
  });
  assert.deepEqual(basePricing, {
    unitPrice: 1290,
    originalPrice: null,
    discountPercent: null,
  });

  const extendedPricing = computeEffectivePricing(lotus, {
    'chain-length': 'len-20',
    'clasp-style': 'clasp-hook',
  });
  assert.deepEqual(extendedPricing, {
    unitPrice: 1490,
    originalPrice: null,
    discountPercent: null,
  });

  const discountedProduct = { ...lotus, originalPrice: 1600 };
  const offerPricing = computeEffectivePricing(discountedProduct, {
    'chain-length': 'len-18',
    'clasp-style': 'clasp-barrel',
  });
  assert.equal(offerPricing.unitPrice, 1290);
  assert.equal(offerPricing.originalPrice, 1600);
  assert.equal(offerPricing.discountPercent, 19);
});

test('validateVariantSelections enforces required groups and rejects unavailable options', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const missing = validateVariantSelections(lotus, {});
  assert.equal(missing.valid, false);
  assert.deepEqual(missing.missingGroupNames, ['Chain Length', 'Clasp Preference']);

  const unavailable = validateVariantSelections(lotus, {
    'chain-length': 'len-22',
    'clasp-style': 'clasp-barrel',
  });
  assert.equal(unavailable.valid, false);
  assert.equal(unavailable.unavailableOptionLabels.length, 1);

  const valid = validateVariantSelections(lotus, getDefaultVariantSelections(lotus));
  assert.equal(valid.valid, true);
});

test('buildCartItemPayload validates and structures Phase 5 cart payload accurately', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const result = buildCartItemPayload(
    lotus,
    { 'chain-length': 'len-20', 'clasp-style': 'clasp-barrel' },
    2,
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.payload.productId, lotus.id);
    assert.equal(result.payload.productSlug, lotus.slug);
    assert.equal(result.payload.unitPrice, 1410);
    assert.equal(result.payload.quantity, 2);
    assert.equal(result.payload.selectedVariants.length, 2);
  }
});

test('getRelatedProducts excludes the current product and returns distinct recommendations', () => {
  const current = FEATURED_PRODUCTS[0];
  const related = getRelatedProducts(FEATURED_PRODUCTS, current, 4);
  assert.equal(related.length, 3);
  assert.equal(
    related.some((p) => p.slug === current.slug),
    false,
  );
});

test('validateIndianPinCode and clampQuantity enforce clean boundaries', () => {
  assert.equal(validateIndianPinCode('400001').valid, true);
  assert.equal(validateIndianPinCode('012345').valid, false);
  assert.equal(validateIndianPinCode('4000').valid, false);
  assert.equal(clampQuantity(0, 8), 1);
  assert.equal(clampQuantity(15, 8), 8);
});

test('buildProductJsonLd emits valid Schema.org Product markup without fabricated ratings', () => {
  const noir = FEATURED_PRODUCTS[3];
  const jsonLd = buildProductJsonLd(
    noir,
    'https://example.com/products/noir-faceted-crystal-pendant',
    950,
    'Shree Radheshyam',
  );
  assert.equal(jsonLd['@type'], 'Product');
  assert.equal(jsonLd.name, noir.name);
  assert.equal('aggregateRating' in jsonLd, false);
});
