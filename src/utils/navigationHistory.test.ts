import assert from 'node:assert/strict';
import test from 'node:test';
import { FEATURED_PRODUCTS } from '../data/products';
import {
  buildNextHistoryState,
  canNavigateBackInApp,
  ensureInitialHistoryState,
  readEntryScrollPosition,
  resolveInnerPageNavigation,
  saveEntryScrollPosition,
} from './navigationHistory';
import { getStickyNavbarOffset, resolveAnchorScrollY } from './smoothScroll';

test('canNavigateBackInApp detects direct external entry vs valid in-app navigation', () => {
  assert.equal(canNavigateBackInApp(null), false);
  assert.equal(canNavigateBackInApp({}), false);

  const initial = ensureInitialHistoryState(null);
  assert.equal(initial.wasMissing, true);
  assert.equal(initial.meta.inAppIndex, 0);
  assert.equal(canNavigateBackInApp(initial.state), false);

  const next = buildNextHistoryState(initial.state, 'collection');
  assert.equal(next.meta.inAppIndex, 1);
  assert.equal(next.meta.originSectionHash, 'collection');
  assert.equal(canNavigateBackInApp(next.state), true);
});

test('saveEntryScrollPosition and readEntryScrollPosition clamp negative coordinates cleanly', () => {
  saveEntryScrollPosition('entry-shop-1', 1248.6);
  saveEntryScrollPosition('entry-negative', -45);

  assert.equal(readEntryScrollPosition('entry-shop-1'), 1249);
  assert.equal(readEntryScrollPosition('entry-negative'), 0);
  assert.equal(readEntryScrollPosition('non-existent-entry'), null);
});

test('resolveInnerPageNavigation adapts breadcrumbs and fallback for direct vs in-app product visits', () => {
  const sampleProduct = FEATURED_PRODUCTS[0];
  const directProductInfo = resolveInnerPageNavigation(
    { page: 'product', slug: sampleProduct.slug },
    FEATURED_PRODUCTS,
    null,
  );
  assert.ok(directProductInfo);
  assert.equal(directProductInfo.canGoBackInHistory, false);
  assert.deepEqual(directProductInfo.backFallbackTarget, { type: 'shop' });
  assert.deepEqual(
    directProductInfo.breadcrumbs.map((b) => b.label),
    ['Home', 'Shop', sampleProduct.name],
  );

  const fromCarousel = buildNextHistoryState(
    ensureInitialHistoryState(null).state,
    'collection-carousel',
  );
  const inAppProductInfo = resolveInnerPageNavigation(
    { page: 'product', slug: sampleProduct.slug },
    FEATURED_PRODUCTS,
    fromCarousel.state,
  );
  assert.ok(inAppProductInfo);
  assert.equal(inAppProductInfo.canGoBackInHistory, true);
  assert.deepEqual(
    inAppProductInfo.breadcrumbs.map((b) => b.label),
    ['Home', 'Collection', sampleProduct.name],
  );
  assert.equal(
    resolveInnerPageNavigation({ page: 'home' }, FEATURED_PRODUCTS, fromCarousel.state),
    null,
  );
});

test('smoothScroll offset helpers account for sticky navbar height safely', () => {
  assert.equal(getStickyNavbarOffset(76, 14), 90);
  assert.equal(getStickyNavbarOffset(-10, 14), 14);
  assert.equal(resolveAnchorScrollY(420, 600, 90), 930);
  assert.equal(resolveAnchorScrollY(40, 20, 90), 0);
});
