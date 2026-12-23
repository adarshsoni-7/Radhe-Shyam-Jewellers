import { useEffect, useState } from 'react';
import { LogOut, Package, Search, Shield, Trash2, User as UserIcon, X } from 'lucide-react';
import type { Product } from '../data/products';
import type { SupportTopic } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import type { CartItemPayload } from '../utils/cartAdapter';
import { filterProducts, formatPrice } from '../utils/catalog';
import { getAccountPath, getAdminPath } from '../utils/router';
import { Button } from './Button';
import { GoogleSignInButton } from './GoogleSignInButton';

export type DrawerState =
  | { type: 'search' }
  | { type: 'account' }
  | { type: 'bag' }
  | { type: 'support'; topic: SupportTopic }
  | null;

interface UtilityDrawerProps {
  drawer: DrawerState;
  products: readonly Product[];
  bagItems?: readonly CartItemPayload[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onRemoveBagItem?: (index: number) => void;
  onNavigateHome?: (hash?: string) => void;
  onNavigateAccount?: () => void;
  onNavigateAdmin?: () => void;
}

export function UtilityDrawer({
  drawer,
  products,
  bagItems = [],
  onClose,
  onSelectProduct,
  onRemoveBagItem,
  onNavigateHome,
  onNavigateAccount,
  onNavigateAdmin,
}: UtilityDrawerProps) {
  const { user, profile, isAdmin, authLoading, authError, signInWithGoogle, signOutUser } = useAuth();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!drawer) {
      setQuery('');
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawer, onClose]);

  if (!drawer) {
    return null;
  }

  const results = drawer.type === 'search' ? filterProducts(products, query) : [];

  const title =
    drawer.type === 'search'
      ? 'Search Collection'
      : drawer.type === 'account'
        ? 'Account'
        : drawer.type === 'bag'
          ? 'Shopping Bag'
          : drawer.topic.title;

  const bagSubtotal = bagItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const bagCurrency = bagItems[0]?.currency ?? 'INR';

  const handleBrowseCollection = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigateHome) {
      event.preventDefault();
      onClose();
      onNavigateHome('collection');
    } else {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="utility-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#292019]/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className="w-full max-w-md h-full bg-[#FBF8F4] border-l border-[#E6DCD1] flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6DCD1]">
          <h2 id="utility-drawer-title" className="font-serif text-xl text-[#292019]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {drawer.type === 'search' && (
            <div>
              <label htmlFor="collection-search-input" className="sr-only">
                Search crystal jewelry
              </label>
              <div className="relative">
                <Search
                  size={17}
                  strokeWidth={1.5}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78695D] pointer-events-none"
                />
                <input
                  id="collection-search-input"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by piece or crystal..."
                  autoFocus
                  className="w-full min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] pl-10 pr-4 text-sm text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <div className="mt-6">
                <p className="text-xs tracking-[0.08em] text-[#78695D]">
                  {results.length === 1
                    ? '1 piece in collection'
                    : `${results.length} pieces in collection`}
                </p>

                {results.length === 0 ? (
                  <p className="mt-6 text-sm text-[#78695D] leading-relaxed">
                    No matching pieces found for &ldquo;{query}&rdquo;. Try searching for
                    &ldquo;Lotus&rdquo;, &ldquo;Onyx&rdquo;, or &ldquo;Gold&rdquo;.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#E6DCD1]">
                    {results.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(item);
                          }}
                          className="w-full py-3.5 flex items-center gap-4 text-left hover:bg-[#F5EEE6]/60 transition-colors px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                        >
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-14 h-[72px] object-contain bg-[#F5EEE6] border border-[#E6DCD1] p-1 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-serif text-base text-[#292019] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#78695D] mt-0.5 truncate">
                              {item.crystalType}
                            </p>
                            <p className="text-xs font-medium tabular-nums text-[#292019] mt-1">
                              {formatPrice(item.price, item.currency)}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {drawer.type === 'account' && (
            <div className="space-y-6">
              {!user ? (
                <>
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
                      PRIVATE CLIENT ACCESS
                    </p>
                    <p className="text-sm leading-relaxed text-[#78695D]">
                      Sign in with Google to synchronize your shopping bag, save delivery
                      addresses, and review your verified orders.
                    </p>
                  </div>

                  {authError && (
                    <p role="alert" className="text-xs text-[#8C3B2B]">
                      {authError}
                    </p>
                  )}

                  <GoogleSignInButton
                    label="Continue with Google"
                    loading={authLoading}
                    onClick={() => {
                      void signInWithGoogle();
                    }}
                    className="w-full"
                  />

                  {onNavigateAccount && (
                    <Button
                      href={getAccountPath()}
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                        event.preventDefault();
                        onClose();
                        onNavigateAccount();
                      }}
                    >
                      Open Account Page
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 space-y-1">
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
                      {isAdmin ? 'ATELIER ADMINISTRATOR' : 'SIGNED IN'}
                    </p>
                    <p className="font-serif text-lg text-[#292019]">
                      {profile?.fullName || user.displayName || 'Valued Guest'}
                    </p>
                    <p className="text-xs text-[#78695D] break-all">{user.email}</p>
                  </div>

                  <div className="space-y-2.5">
                    {onNavigateAccount && (
                      <Button
                        href={getAccountPath()}
                        variant="primary"
                        size="md"
                        className="w-full gap-2"
                        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                          event.preventDefault();
                          onClose();
                          onNavigateAccount();
                        }}
                      >
                        <UserIcon size={15} strokeWidth={1.6} aria-hidden="true" />
                        <span>My Profile, Addresses &amp; Orders</span>
                      </Button>
                    )}

                    {isAdmin && onNavigateAdmin && (
                      <Button
                        href={getAdminPath()}
                        variant="secondary"
                        size="md"
                        className="w-full gap-2"
                        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                          event.preventDefault();
                          onClose();
                          onNavigateAdmin();
                        }}
                      >
                        <Shield size={15} strokeWidth={1.6} aria-hidden="true" />
                        <span>Atelier Admin Dashboard</span>
                      </Button>
                    )}

                    <Button
                      href="/#collection"
                      variant="secondary"
                      size="md"
                      className="w-full gap-2"
                      onClick={handleBrowseCollection}
                    >
                      <Package size={15} strokeWidth={1.6} aria-hidden="true" />
                      <span>Explore Collection</span>
                    </Button>
                  </div>

                  <div className="border-t border-[#E6DCD1] pt-4">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => {
                        void signOutUser().then(() => onClose());
                      }}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer"
                    >
                      <LogOut size={14} strokeWidth={1.6} aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {drawer.type === 'bag' && (
            <div className="space-y-6">
              {bagItems.length === 0 ? (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed text-[#78695D]">
                    Your shopping bag is currently empty. Select a piece from our collection to
                    begin.
                  </p>
                  <Button
                    href="/#collection"
                    variant="primary"
                    size="md"
                    onClick={handleBrowseCollection}
                  >
                    Explore Collection
                  </Button>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-[#E6DCD1]">
                    {bagItems.map((item, index) => (
                      <li
                        key={`${item.productId}-${item.selectedVariants.map((v) => v.optionId).join('-')}`}
                        className="py-4 first:pt-0 flex gap-4"
                      >
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 object-contain bg-[#F5EEE6] border border-[#E6DCD1] p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-serif text-base text-[#292019] leading-snug">
                              {item.productName}
                            </p>
                            {onRemoveBagItem && (
                              <button
                                type="button"
                                onClick={() => onRemoveBagItem(index)}
                                aria-label={`Remove ${item.productName} from bag`}
                                className="inline-flex items-center justify-center w-8 h-8 -mt-1 -mr-1 text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                              >
                                <Trash2 size={15} strokeWidth={1.6} />
                              </button>
                            )}
                          </div>

                          {item.selectedVariants.length > 0 && (
                            <p className="text-xs text-[#78695D]">
                              {item.selectedVariants
                                .map((variant) => `${variant.groupName}: ${variant.optionLabel}`)
                                .join(' · ')}
                            </p>
                          )}

                          <div className="pt-1 flex items-center justify-between text-xs text-[#292019]">
                            <span className="text-[#78695D]">Qty {item.quantity}</span>
                            <span className="font-medium tabular-nums">
                              {formatPrice(item.unitPrice * item.quantity, item.currency)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-[#E6DCD1] space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs uppercase tracking-[0.14em] text-[#78695D]">
                        Estimated Subtotal
                      </span>
                      <span className="font-serif text-xl tabular-nums text-[#292019]">
                        {formatPrice(bagSubtotal, bagCurrency)}
                      </span>
                    </div>
                    <Button
                      href="/#collection"
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={handleBrowseCollection}
                    >
                      Continue Exploring
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {drawer.type === 'support' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-[#292019]/85">
                {drawer.topic.summary}
              </p>
              <Button variant="secondary" size="md" onClick={onClose}>
                Return to Storefront
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
