import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CartList } from '../components/Cart/CartList';
import { CartSummary } from '../components/Cart/CartSummary';
import { EmptyCart } from '../components/Cart/EmptyCart';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { applyPageSeo } from '../utils/seo';

interface CartPageProps {
  onNavigateHome: (hash?: string) => void;
  onNavigateProduct: (slug: string) => void;
  onNavigateCheckout: () => void;
}

export function CartPage({
  onNavigateHome,
  onNavigateProduct,
  onNavigateCheckout,
}: CartPageProps) {
  const {
    items,
    itemCount,
    pricing,
    updateQuantity,
    updateVariant,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  useEffect(() => {
    applyPageSeo({
      title: `Shopping Cart — ${SITE_CONFIG.brandName}`,
      description: 'Review your selected crystal jewelry pieces and order summary.',
      canonicalUrl: `${window.location.origin}/cart`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  return (
    <section
      aria-labelledby="cart-page-heading"
      className="w-full bg-[#FBF8F4] py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {items.length === 0 ? (
          <EmptyCart onExploreCollection={() => onNavigateHome('collection')} />
        ) : (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DCD1] pb-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
                  YOUR SELECTION
                </p>
                <h1
                  id="cart-page-heading"
                  className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
                >
                  Shopping Cart
                </h1>
                <p className="mt-1.5 text-sm text-[#78695D]">
                  {itemCount === 1
                    ? '1 handcrafted crystal piece ready for checkout.'
                    : `${itemCount} handcrafted crystal pieces ready for checkout.`}
                </p>
              </div>

              <a
                href="/#collection"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateHome('collection');
                }}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#78695D] hover:text-[#292019] transition-colors self-start sm:self-auto"
              >
                <ArrowLeft size={14} strokeWidth={1.6} />
                <span>Continue Exploring</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <CartList
                  items={items}
                  onUpdateQuantity={updateQuantity}
                  onUpdateVariant={updateVariant}
                  onRemove={removeItem}
                  onNavigateProduct={onNavigateProduct}
                />
              </div>

              <div className="lg:col-span-5 xl:col-span-4">
                <CartSummary
                  pricing={pricing}
                  onApplyCoupon={applyCoupon}
                  onRemoveCoupon={removeCoupon}
                  onProceedToCheckout={onNavigateCheckout}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
