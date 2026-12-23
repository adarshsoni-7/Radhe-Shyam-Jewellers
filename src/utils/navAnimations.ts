import type { AppRoute } from './router';

export const NAV_ANIMATION_TOKENS = {
  accentHex: '#C49A55',
  scrollThresholdPx: 80,
  entrance: {
    initialOpacity: 0,
    initialY: -10,
    durationSec: 0.65,
    staggerSec: 0.1,
    ease: 'power3.out',
  },
  mobileMenu: {
    backdropDurationSec: 0.28,
    panelDurationSec: 0.34,
    linkStaggerSec: 0.06,
    linkYOffset: 10,
    exitDurationSec: 0.24,
  },
  routeTransition: {
    fadeOutDurationSec: 0.16,
    fadeInDurationSec: 0.3,
    yOffsetPx: 10,
  },
} as const;

export function isNavbarScrolled(
  scrollY: number,
  thresholdPx: number = NAV_ANIMATION_TOKENS.scrollThresholdPx,
): boolean {
  if (!Number.isFinite(scrollY) || scrollY < 0) return false;
  return scrollY >= thresholdPx;
}

export function getRouteTransitionKey(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return 'home';
    case 'collections':
      return 'collections';
    case 'shop':
      return route.collection ? `shop:${route.collection}` : 'shop';
    case 'wishlist':
      return 'wishlist';
    case 'track-order':
      return 'track-order';
    case 'product':
      return `product:${route.slug}`;
    case 'cart':
      return 'cart';
    case 'checkout':
      return 'checkout';
    case 'order-confirmation':
      return `order-confirmation:${route.orderId}`;
    case 'account':
      return 'account';
    case 'admin':
      return 'admin';
    case 'not-found':
      return `not-found:${route.path}`;
  }
}

export function resolveActiveNavHref(
  route: AppRoute,
  activeHomeSectionHash: string,
): string | null {
  if (route.page === 'shop' || route.page === 'product') {
    return '/shop';
  }
  if (route.page === 'collections') {
    return '/collections';
  }
  if (route.page !== 'home') {
    return null;
  }

  const normalized = activeHomeSectionHash.replace(/^#/, '').trim();
  switch (normalized) {
    case 'our-story':
      return '/#our-story';
    case 'collection':
      return '/shop';
    case 'collection-carousel':
      return '/collections';
    case 'home':
    case '':
    default:
      return '/';
  }
}
