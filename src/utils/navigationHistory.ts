import type { Product } from '../data/products';
import type { AppRoute } from './router';
import {
  getAccountPath,
  getCartPath,
  getCollectionsPath,
  getShopPath,
} from './router';

export interface RsHistoryNavMeta {
  entryId: string;
  inAppIndex: number;
  originSectionHash?: string;
}

export interface RsHistoryState {
  rsNav?: RsHistoryNavMeta;
  [key: string]: unknown;
}

export type BreadcrumbNavTarget =
  | { type: 'home'; hash?: string }
  | { type: 'collections' }
  | { type: 'shop'; collection?: string }
  | { type: 'wishlist' }
  | { type: 'track-order'; orderId?: string }
  | { type: 'cart' }
  | { type: 'account' };

export interface BreadcrumbSegment {
  label: string;
  href?: string;
  target?: BreadcrumbNavTarget;
  current?: boolean;
}

export interface InnerPageNavigationInfo {
  canGoBackInHistory: boolean;
  backFallbackTarget: BreadcrumbNavTarget;
  backAriaLabel: string;
  breadcrumbs: readonly BreadcrumbSegment[];
}

const SCROLL_STORAGE_PREFIX = 'rs_scroll_entry_';
const MAX_STORED_SCROLL_ENTRIES = 40;
const inMemoryScrollMap = new Map<string, number>();

export function createHistoryEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function readHistoryNavMeta(state: unknown): RsHistoryNavMeta | null {
  if (!state || typeof state !== 'object') return null;
  const candidate = (state as RsHistoryState).rsNav;
  if (!candidate || typeof candidate !== 'object') return null;
  if (
    typeof candidate.entryId !== 'string' ||
    !candidate.entryId ||
    typeof candidate.inAppIndex !== 'number' ||
    !Number.isFinite(candidate.inAppIndex)
  ) {
    return null;
  }
  return {
    entryId: candidate.entryId,
    inAppIndex: Math.max(0, Math.floor(candidate.inAppIndex)),
    originSectionHash:
      typeof candidate.originSectionHash === 'string' && candidate.originSectionHash.trim()
        ? candidate.originSectionHash.trim()
        : undefined,
  };
}

export function buildNextHistoryState(
  currentState: unknown,
  originSectionHash?: string,
): { state: RsHistoryState; meta: RsHistoryNavMeta } {
  const currentMeta = readHistoryNavMeta(currentState);
  const nextIndex = currentMeta ? currentMeta.inAppIndex + 1 : 1;
  const nextMeta: RsHistoryNavMeta = {
    entryId: createHistoryEntryId(),
    inAppIndex: nextIndex,
    ...(originSectionHash ? { originSectionHash } : {}),
  };

  const baseState =
    currentState && typeof currentState === 'object'
      ? { ...(currentState as Record<string, unknown>) }
      : {};

  return {
    state: {
      ...baseState,
      rsNav: nextMeta,
    },
    meta: nextMeta,
  };
}

export function ensureInitialHistoryState(
  currentState: unknown,
  initialOriginSectionHash?: string,
): { state: RsHistoryState; meta: RsHistoryNavMeta; wasMissing: boolean } {
  const existing = readHistoryNavMeta(currentState);
  if (existing) {
    const baseState =
      currentState && typeof currentState === 'object'
        ? { ...(currentState as Record<string, unknown>) }
        : {};
    return { state: { ...baseState, rsNav: existing }, meta: existing, wasMissing: false };
  }

  const initialMeta: RsHistoryNavMeta = {
    entryId: createHistoryEntryId(),
    inAppIndex: 0,
    ...(initialOriginSectionHash ? { originSectionHash: initialOriginSectionHash } : {}),
  };
  const baseState =
    currentState && typeof currentState === 'object'
      ? { ...(currentState as Record<string, unknown>) }
      : {};

  return {
    state: {
      ...baseState,
      rsNav: initialMeta,
    },
    meta: initialMeta,
    wasMissing: true,
  };
}

export function canNavigateBackInApp(state: unknown): boolean {
  const meta = readHistoryNavMeta(state);
  return Boolean(meta && meta.inAppIndex > 0);
}

export function saveEntryScrollPosition(entryId: string, scrollY: number): void {
  if (!entryId || !Number.isFinite(scrollY)) return;
  const normalizedY = Math.max(0, Math.round(scrollY));

  if (inMemoryScrollMap.size >= MAX_STORED_SCROLL_ENTRIES) {
    const oldestKey = inMemoryScrollMap.keys().next().value;
    if (oldestKey) {
      inMemoryScrollMap.delete(oldestKey);
    }
  }
  inMemoryScrollMap.set(entryId, normalizedY);

  if (typeof sessionStorage !== 'undefined') {
    try {
      sessionStorage.setItem(`${SCROLL_STORAGE_PREFIX}${entryId}`, String(normalizedY));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
}

export function readEntryScrollPosition(entryId: string): number | null {
  if (!entryId) return null;
  if (inMemoryScrollMap.has(entryId)) {
    return inMemoryScrollMap.get(entryId) ?? null;
  }

  if (typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(`${SCROLL_STORAGE_PREFIX}${entryId}`);
      if (raw !== null) {
        const parsed = Number.parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed >= 0) {
          inMemoryScrollMap.set(entryId, parsed);
          return parsed;
        }
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function resolveInnerPageNavigation(
  route: AppRoute,
  products: readonly Product[],
  currentHistoryState: unknown,
): InnerPageNavigationInfo | null {
  if (route.page === 'home') return null;

  const meta = readHistoryNavMeta(currentHistoryState);
  const canGoBackInHistory = canNavigateBackInApp(currentHistoryState);

  switch (route.page) {
    case 'collections':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'home' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Home',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Collections', current: true },
        ],
      };

    case 'shop':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'home' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Home',
        breadcrumbs: route.collection
          ? [
              { label: 'Home', href: '/', target: { type: 'home' } },
              {
                label: 'Collections',
                href: getCollectionsPath(),
                target: { type: 'collections' },
              },
              { label: 'Shop', current: true },
            ]
          : [
              { label: 'Home', href: '/', target: { type: 'home' } },
              { label: 'Shop', current: true },
            ],
      };

    case 'wishlist':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'shop' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Shop',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Wishlist', current: true },
        ],
      };

    case 'track-order':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'home' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Home',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Track Order', current: true },
        ],
      };

    case 'product': {
      const matched = products.find((item) => item.slug === route.slug);
      const fromCollectionCarousel = meta?.originSectionHash === 'collection-carousel';
      const parentSection = fromCollectionCarousel
        ? {
            label: 'Collection',
            href: getCollectionsPath(),
            target: { type: 'collections' as const },
          }
        : {
            label: 'Shop',
            href: getShopPath(),
            target: { type: 'shop' as const },
          };

      return {
        canGoBackInHistory,
        backFallbackTarget: parentSection.target,
        backAriaLabel: canGoBackInHistory
          ? 'Go back to previous page'
          : `Back to ${parentSection.label}`,
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          parentSection,
          { label: matched?.name ?? 'Necklace Details', current: true },
        ],
      };
    }

    case 'cart':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'shop' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Shop',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Shop', href: getShopPath(), target: { type: 'shop' } },
          { label: 'Shopping Bag', current: true },
        ],
      };

    case 'checkout':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'cart' },
        backAriaLabel: canGoBackInHistory
          ? 'Go back to previous page'
          : 'Back to Shopping Bag',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Shopping Bag', href: getCartPath(), target: { type: 'cart' } },
          { label: 'Checkout', current: true },
        ],
      };

    case 'order-confirmation':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'shop' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Shop',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'My Account', href: getAccountPath(), target: { type: 'account' } },
          { label: 'Order Confirmation', current: true },
        ],
      };

    case 'account':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'home' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Home',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'My Account', current: true },
        ],
      };

    case 'admin':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'account' },
        backAriaLabel: canGoBackInHistory
          ? 'Go back to previous page'
          : 'Back to My Account',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'My Account', href: getAccountPath(), target: { type: 'account' } },
          { label: 'Atelier Admin', current: true },
        ],
      };

    case 'not-found':
      return {
        canGoBackInHistory,
        backFallbackTarget: { type: 'shop' },
        backAriaLabel: canGoBackInHistory ? 'Go back to previous page' : 'Back to Shop',
        breadcrumbs: [
          { label: 'Home', href: '/', target: { type: 'home' } },
          { label: 'Page Not Found', current: true },
        ],
      };
  }
}
