import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { EmptyCart } from '../components/Cart/EmptyCart';
import { CheckoutForm } from '../components/Checkout/CheckoutForm';
import { CheckoutSummary } from '../components/Checkout/CheckoutSummary';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import type { ShippingOptionConfig } from '../services/pricingService';
import { getCartPath } from '../utils/router';
import { applyPageSeo } from '../utils/seo';

interface CheckoutPageProps {
  onNavigateHome: (hash?: string) => void;
  onNavigateCart: () => void;
  onOrderConfirmed: (orderId: string) => void;
}

export function CheckoutPage({
  onNavigateHome,
  onNavigateCart,
  onOrderConfirmed,
}: CheckoutPageProps) {
  const { items, appliedCouponCode, applyCoupon, removeCoupon, clearCart, getCheckoutPricing } =
    useCart();
  const [shippingMethodId, setShippingMethodId] =
    useState<ShippingOptionConfig['id']>('standard');

  const checkoutPricing = getCheckoutPricing(shippingMethodId);

  useEffect(() => {
    applyPageSeo({
      title: `Checkout — ${SITE_CONFIG.brandName}`,
      description: 'Complete your delivery and contact details for your crystal jewelry selection.',
      canonicalUrl: `${window.location.origin}/checkout`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  const handleOrderCreated = (orderId: string) => {
    clearCart();
    onOrderConfirmed(orderId);
  };

  return (
    <section
      aria-labelledby="checkout-page-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {items.length === 0 ? (
          <EmptyCart onExploreCollection={() => onNavigateHome('collection')} />
        ) : (
          <div className="space-y-8 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DCD1] pb-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
                  SECURE CHECKOUT
                </p>
                <h1
                  id="checkout-page-heading"
                  className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
                >
                  Complete Your Details
                </h1>
              </div>

              <a
                href={getCartPath()}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateCart();
                }}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#78695D] hover:text-[#292019] transition-colors self-start sm:self-auto"
              >
                <ArrowLeft size={14} strokeWidth={1.6} />
                <span>Return to Cart</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <CheckoutForm
                  items={items}
                  pricing={checkoutPricing}
                  appliedCouponCode={appliedCouponCode}
                  shippingMethodId={shippingMethodId}
                  onShippingMethodChange={setShippingMethodId}
                  onOrderCreated={handleOrderCreated}
                />
              </div>

              <div className="lg:col-span-5 xl:col-span-4">
                <CheckoutSummary
                  items={items}
                  pricing={checkoutPricing}
                  onApplyCoupon={applyCoupon}
                  onRemoveCoupon={removeCoupon}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
