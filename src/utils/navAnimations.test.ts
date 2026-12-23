import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRouteTransitionKey,
  isNavbarScrolled,
  NAV_ANIMATION_TOKENS,
  resolveActiveNavHref,
} from './navAnimations';
import {
  getCollectionsPath,
  getShopPath,
  getTrackOrderPath,
  getWishlistPath,
  parseAppRoute,
} from './router';

test('isNavbarScrolled flips strictly at the 80px glass navbar threshold', () => {
  assert.equal(isNavbarScrolled(-10), false);
  assert.equal(isNavbarScrolled(0), false);
  assert.equal(isNavbarScrolled(79), false);
  assert.equal(isNavbarScrolled(80), true);
  assert.equal(isNavbarScrolled(240), true);
  assert.equal(NAV_ANIMATION_TOKENS.accentHex, '#C49A55');
});

test('parseAppRoute resolves /collections, /shop, /wishlist, and /track-order routes cleanly', () => {
  assert.deepEqual(parseAppRoute(getCollectionsPath()), { page: 'collections' });
  assert.deepEqual(parseAppRoute(getShopPath()), { page: 'shop' });
  assert.deepEqual(parseAppRoute('/shop', '?collection=statement-festive'), {
    page: 'shop',
    collection: 'statement-festive',
  });
  assert.deepEqual(parseAppRoute(getWishlistPath()), { page: 'wishlist' });
  assert.deepEqual(parseAppRoute(getTrackOrderPath()), { page: 'track-order' });
  assert.deepEqual(parseAppRoute('/track-order', '?orderId=ord_123'), {
    page: 'track-order',
    orderId: 'ord_123',
  });
});

test('getRouteTransitionKey keeps home hash navigation non-duplicating and distinguishes routes', () => {
  assert.equal(getRouteTransitionKey({ page: 'home' }), 'home');
  assert.equal(getRouteTransitionKey({ page: 'collections' }), 'collections');
  assert.equal(getRouteTransitionKey({ page: 'shop' }), 'shop');
  assert.equal(getRouteTransitionKey({ page: 'shop', collection: 'signature-noir' }), 'shop:signature-noir');
  assert.equal(getRouteTransitionKey({ page: 'wishlist' }), 'wishlist');
  assert.equal(getRouteTransitionKey({ page: 'track-order' }), 'track-order');
  assert.equal(
    getRouteTransitionKey({ page: 'product', slug: 'noir-faceted-crystal-pendant' }),
    'product:noir-faceted-crystal-pendant',
  );
  assert.equal(getRouteTransitionKey({ page: 'cart' }), 'cart');
});

test('resolveActiveNavHref resolves Home, Shop, Collection, About, and Product detail active underlines', () => {
  assert.equal(resolveActiveNavHref({ page: 'home' }, 'home'), '/');
  assert.equal(resolveActiveNavHref({ page: 'home' }, '#collection'), '/shop');
  assert.equal(resolveActiveNavHref({ page: 'home' }, 'collection-carousel'), '/collections');
  assert.equal(resolveActiveNavHref({ page: 'home' }, 'our-story'), '/#our-story');
  assert.equal(resolveActiveNavHref({ page: 'shop' }, 'home'), '/shop');
  assert.equal(resolveActiveNavHref({ page: 'collections' }, 'home'), '/collections');
  assert.equal(
    resolveActiveNavHref({ page: 'product', slug: 'noir-faceted-crystal-pendant' }, 'home'),
    '/shop',
  );
  assert.equal(resolveActiveNavHref({ page: 'cart' }, 'home'), null);
  assert.equal(resolveActiveNavHref({ page: 'wishlist' }, 'home'), null);
  assert.equal(resolveActiveNavHref({ page: 'track-order' }, 'home'), null);
});
