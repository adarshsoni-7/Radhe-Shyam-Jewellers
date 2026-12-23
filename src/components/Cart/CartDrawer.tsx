import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatPrice } from '../../utils/catalog';
import { getCartPath, getCheckoutPath } from '../../utils/router';
import { Button } from '../Button';
import { CartList } from './CartList';
import { EmptyCart } from './EmptyCart';

interface CartDrawerProps {
  onNavigateHome: (hash?: string) => void;
  onNavigateProduct: (slug: string) => void;
  onNavigateCart: () => void;
  onNavigateCheckout: () => void;
}

export function CartDrawer({
  onNavigateHome,
  onNavigateProduct,
  onNavigateCart,
  onNavigateCheckout,
}: CartDrawerProps) {
  const {
    items,
    itemCount,
    pricing,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (drawerOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-heading"
      data-testid="cart-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-[#292019]/40 backdrop-blur-[2px]"
      onClick={closeDrawer}
    >
      <div
        data-lenis-prevent
        className="w-full max-w-md sm:max-w-[440px] h-full bg-[#FBF8F4] border-l border-[#E6DCD1] flex flex-col shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-5 border-b border-[#E6DCD1]">
          <div>
            <h2 id="cart-drawer-heading" className="font-serif text-xl text-[#292019]">
              Shopping Bag
            </h2>
            <p className="text-xs text-[#78695D] mt-0.5">
              {itemCount === 0
                ? 'Empty'
                : itemCount === 1
                  ? '1 piece selected'
                  : `${itemCount} pieces selected`}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <EmptyCart
              compact
              onExploreCollection={() => {
                closeDrawer();
                onNavigateHome('collection');
              }}
            />
          ) : (
            <CartList
              items={items}
              compact
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
              onNavigateProduct={(slug) => {
                closeDrawer();
                onNavigateProduct(slug);
              }}
            />
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#E6DCD1] bg-[#FBF8F4] px-6 py-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-[0.14em] text-[#78695D]">
                  Subtotal
                </span>
                <span
                  data-testid="drawer-subtotal"
                  className="font-serif text-xl tabular-nums text-[#292019]"
                >
                  {formatPrice(pricing.subtotal, pricing.currency)}
                </span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex items-baseline justify-between text-xs text-[#2E6B47]">
                  <span>Discount ({pricing.appliedCoupon?.code})</span>
                  <span className="tabular-nums">
                    −{formatPrice(pricing.discountAmount, pricing.currency)}
                  </span>
                </div>
              )}
              <p className="text-[11px] text-[#78695D]">
                Shipping and verified taxes calculated at checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                href={getCartPath()}
                variant="secondary"
                size="md"
                className="w-full"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  closeDrawer();
                  onNavigateCart();
                }}
              >
                View Cart
              </Button>
              <Button
                href={getCheckoutPath()}
                variant="primary"
                size="md"
                className="w-full"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  closeDrawer();
                  onNavigateCheckout();
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
