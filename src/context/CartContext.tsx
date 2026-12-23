import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { FEATURED_PRODUCTS } from '../data/products';
import { useAuth } from '../hooks/useAuth';
import {
  addItemToCart,
  getCartItemCount,
  loadCartFromStorage,
  removeItemFromCart,
  saveCartToStorage,
  updateItemQuantity,
  updateItemVariant,
  type CartLineItem,
} from '../services/cartService';
import {
  clearUserCartInFirestore,
  fetchUserCartItems,
  syncUserCartToFirestore,
} from '../services/firestoreCartService';
import { mergeGuestAndRemoteCart } from '../services/phase6Validation';
import {
  calculateOrderPricing,
  validateCouponCode,
  type OrderPricingSummary,
  type ShippingOptionConfig,
} from '../services/pricingService';
import type { CartAdapterResult, CartItemPayload } from '../utils/cartAdapter';

export interface CartContextValue {
  items: readonly CartLineItem[];
  itemCount: number;
  appliedCouponCode: string | null;
  pricing: OrderPricingSummary;
  drawerOpen: boolean;
  liveAnnouncement: string;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (payload: CartItemPayload) => CartAdapterResult;
  updateQuantity: (lineId: string, nextQuantity: number) => void;
  updateVariant: (lineId: string, groupId: string, optionId: string) => { ok: boolean; message: string };
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  applyCoupon: (rawCode: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  getCheckoutPricing: (shippingMethodId: ShippingOptionConfig['id']) => OrderPricingSummary;
}

export const CartContext = createContext<CartContextValue | null>(null);

function getBrowserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { authReady, user, profile } = useAuth();
  const [cartState, setCartState] = useState<{
    items: CartLineItem[];
    couponCode: string | null;
  }>(() => loadCartFromStorage(getBrowserStorage(), FEATURED_PRODUCTS));

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Track which authenticated user UID has completed initial guest-to-user cart merge
  const mergedForUidRef = useRef<string | null>(null);
  const latestItemsRef = useRef<CartLineItem[]>(cartState.items);
  latestItemsRef.current = cartState.items;

  useEffect(() => {
    saveCartToStorage(getBrowserStorage(), cartState);
  }, [cartState]);

  // Guest-to-authenticated cart merge on sign-in (waits for profile doc to exist for Master Gate)
  useEffect(() => {
    if (!authReady) return;
    const uid = user?.uid ?? null;
    if (!uid || !profile) {
      if (!uid) {
        mergedForUidRef.current = null;
      }
      return;
    }
    if (mergedForUidRef.current === uid) {
      return;
    }

    let active = true;
    mergedForUidRef.current = uid;

    (async () => {
      try {
        const remoteItems = await fetchUserCartItems(uid, FEATURED_PRODUCTS);
        if (!active) return;

        const guestItems = latestItemsRef.current;
        const merged = mergeGuestAndRemoteCart(guestItems, remoteItems, FEATURED_PRODUCTS);

        setCartState((prev) => ({
          ...prev,
          items: merged,
        }));

        if (merged.length > 0 || remoteItems.length > 0) {
          await syncUserCartToFirestore(uid, merged);
        }
      } catch (error) {
        console.error('Persistent cart merge failed:', error);
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, user?.uid, profile]);

  // Debounced Firestore sync for authenticated cart changes (quota-friendly, skips burst writes)
  useEffect(() => {
    const uid = user?.uid ?? null;
    if (!authReady || !uid || !profile || mergedForUidRef.current !== uid) {
      return;
    }

    const timer = window.setTimeout(() => {
      void syncUserCartToFirestore(uid, cartState.items).catch((error) => {
        console.error('Firestore cart sync failed:', error);
      });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [authReady, user?.uid, profile, cartState.items]);

  const itemCount = useMemo(
    () => getCartItemCount(cartState.items),
    [cartState.items],
  );

  const pricing = useMemo(
    () =>
      calculateOrderPricing({
        items: cartState.items,
        couponCode: cartState.couponCode,
        includeShipping: false,
      }),
    [cartState.items, cartState.couponCode],
  );

  const getCheckoutPricing = useCallback(
    (shippingMethodId: ShippingOptionConfig['id']) =>
      calculateOrderPricing({
        items: cartState.items,
        couponCode: cartState.couponCode,
        shippingMethodId,
        includeShipping: true,
      }),
    [cartState.items, cartState.couponCode],
  );

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addToCart = useCallback(
    (payload: CartItemPayload): CartAdapterResult => {
      let result: CartAdapterResult = {
        ok: false,
        message: 'Could not add this piece to your shopping bag.',
      };

      setCartState((prev) => {
        const mutation = addItemToCart(prev.items, payload, FEATURED_PRODUCTS);
        result = {
          ok: mutation.ok,
          message: mutation.message,
          payload,
        };
        if (!mutation.ok) {
          return prev;
        }
        return {
          ...prev,
          items: mutation.items,
        };
      });

      setLiveAnnouncement(result.message);
      return result;
    },
    [],
  );

  const updateQuantity = useCallback((lineId: string, nextQuantity: number) => {
    setCartState((prev) => {
      const target = prev.items.find((item) => item.lineId === lineId);
      const nextItems = updateItemQuantity(prev.items, lineId, nextQuantity);
      if (target) {
        const updated = nextItems.find((item) => item.lineId === lineId);
        if (updated && updated.quantity !== target.quantity) {
          setLiveAnnouncement(`Updated ${target.productName} quantity to ${updated.quantity}.`);
        }
      }
      return {
        ...prev,
        items: nextItems,
      };
    });
  }, []);

  const updateVariant = useCallback(
    (lineId: string, groupId: string, optionId: string) => {
      let feedback = { ok: false, message: 'Unable to update variant.' };

      setCartState((prev) => {
        const mutation = updateItemVariant(
          prev.items,
          lineId,
          groupId,
          optionId,
          FEATURED_PRODUCTS,
        );
        feedback = { ok: mutation.ok, message: mutation.message };
        if (!mutation.ok) {
          return prev;
        }
        return {
          ...prev,
          items: mutation.items,
        };
      });

      setLiveAnnouncement(feedback.message);
      return feedback;
    },
    [],
  );

  const removeItem = useCallback((lineId: string) => {
    setCartState((prev) => {
      const target = prev.items.find((item) => item.lineId === lineId);
      const nextItems = removeItemFromCart(prev.items, lineId);
      if (target) {
        setLiveAnnouncement(`Removed ${target.productName} from your shopping bag.`);
      }
      return {
        items: nextItems,
        couponCode: nextItems.length === 0 ? null : prev.couponCode,
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartState({ items: [], couponCode: null });
    setLiveAnnouncement('Shopping bag cleared.');
    if (user?.uid && profile) {
      void clearUserCartInFirestore(user.uid).catch((error) => {
        console.error('Failed to clear Firestore cart:', error);
      });
    }
  }, [user?.uid, profile]);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const subtotal = cartState.items.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );
      const check = validateCouponCode(rawCode, subtotal);
      if (!check.valid || !check.coupon) {
        return {
          ok: false,
          message: check.error ?? 'This promotional code is not valid.',
        };
      }

      setCartState((prev) => ({
        ...prev,
        couponCode: check.coupon!.code,
      }));
      const msg = `Applied ${check.coupon.code} (${check.coupon.label}).`;
      setLiveAnnouncement(msg);
      return { ok: true, message: msg };
    },
    [cartState.items],
  );

  const removeCoupon = useCallback(() => {
    setCartState((prev) => ({
      ...prev,
      couponCode: null,
    }));
    setLiveAnnouncement('Promotional code removed.');
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items: cartState.items,
      itemCount,
      appliedCouponCode: cartState.couponCode,
      pricing,
      drawerOpen,
      liveAnnouncement,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      updateVariant,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      getCheckoutPricing,
    }),
    [
      cartState.items,
      cartState.couponCode,
      itemCount,
      pricing,
      drawerOpen,
      liveAnnouncement,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      updateVariant,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      getCheckoutPricing,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </CartContext.Provider>
  );
}
