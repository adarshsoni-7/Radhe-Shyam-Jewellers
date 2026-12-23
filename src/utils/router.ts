export type AppRoute =
  | { page: 'home' }
  | { page: 'collections' }
  | { page: 'shop'; collection?: string }
  | { page: 'wishlist' }
  | { page: 'track-order'; orderId?: string }
  | { page: 'product'; slug: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderId: string }
  | { page: 'account' }
  | { page: 'admin' }
  | { page: 'not-found'; path: string };

/**
 * Parses a URL pathname (and optional search query string) into a structured application route.
 */
export function parseAppRoute(rawPathname: string, rawSearch: string = ''): AppRoute {
  const normalized = rawPathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch);

  if (normalized === '/' || normalized === '/index.html') {
    return { page: 'home' };
  }

  if (normalized === '/collections' || normalized === '/collection') {
    return { page: 'collections' };
  }

  if (normalized === '/shop') {
    const collection = params.get('collection')?.trim() || undefined;
    return collection ? { page: 'shop', collection } : { page: 'shop' };
  }

  if (normalized === '/wishlist') {
    return { page: 'wishlist' };
  }

  if (normalized === '/track-order' || normalized === '/order-tracker') {
    const orderId = params.get('orderId')?.trim() || undefined;
    return orderId ? { page: 'track-order', orderId } : { page: 'track-order' };
  }

  if (normalized === '/cart') {
    return { page: 'cart' };
  }

  if (normalized === '/checkout') {
    return { page: 'checkout' };
  }

  if (normalized === '/account') {
    return { page: 'account' };
  }

  if (normalized === '/admin') {
    return { page: 'admin' };
  }

  const orderMatch = /^\/order-confirmation\/([^/]+)$/.exec(normalized);
  if (orderMatch) {
    return {
      page: 'order-confirmation',
      orderId: decodeURIComponent(orderMatch[1]),
    };
  }

  const productMatch = /^\/products\/([^/]+)$/.exec(normalized);
  if (productMatch) {
    return {
      page: 'product',
      slug: decodeURIComponent(productMatch[1]),
    };
  }

  return { page: 'not-found', path: normalized };
}

export function getCollectionsPath(): string {
  return '/collections';
}

export function getShopPath(collection?: string): string {
  return collection ? `/shop?collection=${encodeURIComponent(collection)}` : '/shop';
}

export function getWishlistPath(): string {
  return '/wishlist';
}

export function getTrackOrderPath(orderId?: string): string {
  return orderId ? `/track-order?orderId=${encodeURIComponent(orderId)}` : '/track-order';
}

/**
 * Builds the canonical relative URL path for a product slug.
 */
export function getProductPath(slug: string): string {
  return `/products/${encodeURIComponent(slug)}`;
}

export function getCartPath(): string {
  return '/cart';
}

export function getCheckoutPath(): string {
  return '/checkout';
}

export function getAccountPath(): string {
  return '/account';
}

export function getAdminPath(): string {
  return '/admin';
}

export function getOrderConfirmationPath(orderId: string): string {
  return `/order-confirmation/${encodeURIComponent(orderId)}`;
}
