import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

export interface WishlistContextValue {
  productIds: readonly string[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const STORAGE_PREFIX = 'rs_wishlist_v1';

function getStorageKey(uid: string | null): string {
  return `${STORAGE_PREFIX}:${uid ?? 'guest'}`;
}

function readStoredIds(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)),
    );
  } catch {
    return [];
  }
}

function writeStoredIds(key: string, ids: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const activeKey = getStorageKey(user?.uid ?? null);

  const [productIds, setProductIds] = useState<string[]>(() => readStoredIds(activeKey));

  // Sync wishlist per account and merge guest wishlist items when a customer signs in
  useEffect(() => {
    const nextIds = readStoredIds(activeKey);
    if (user?.uid) {
      const guestKey = getStorageKey(null);
      const guestIds = readStoredIds(guestKey);
      if (guestIds.length > 0) {
        const merged = Array.from(new Set([...nextIds, ...guestIds]));
        writeStoredIds(activeKey, merged);
        writeStoredIds(guestKey, []);
        setProductIds(merged);
        return;
      }
    }
    setProductIds(nextIds);
  }, [activeKey, user?.uid]);

  const isWishlisted = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds],
  );

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      let added = false;
      setProductIds((prev) => {
        if (prev.includes(productId)) {
          added = false;
          const next = prev.filter((id) => id !== productId);
          writeStoredIds(activeKey, next);
          return next;
        }
        added = true;
        const next = [productId, ...prev];
        writeStoredIds(activeKey, next);
        return next;
      });
      return added;
    },
    [activeKey],
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setProductIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        writeStoredIds(activeKey, next);
        return next;
      });
    },
    [activeKey],
  );

  const clearWishlist = useCallback(() => {
    setProductIds([]);
    writeStoredIds(activeKey, []);
  }, [activeKey]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      productIds,
      wishlistCount: productIds.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [productIds, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
