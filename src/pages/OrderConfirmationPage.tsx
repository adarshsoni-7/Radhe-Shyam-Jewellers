import { useEffect, useState } from 'react';
import { OrderConfirmation } from '../components/Order/OrderConfirmation';
import { SITE_CONFIG } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import { fetchVerifiedOrder, type OrderLookupResult } from '../services/orderService';
import { applyPageSeo } from '../utils/seo';

interface OrderConfirmationPageProps {
  orderId: string;
  onNavigateHome: (hash?: string) => void;
  onNavigateCart: () => void;
  onNavigateAccount: () => void;
}

export function OrderConfirmationPage({
  orderId,
  onNavigateHome,
  onNavigateCart,
  onNavigateAccount,
}: OrderConfirmationPageProps) {
  const { authReady, user, authLoading, signInWithGoogle } = useAuth();
  const [lookup, setLookup] = useState<OrderLookupResult | null>(null);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    setLookup(null);
    fetchVerifiedOrder(orderId).then((result) => {
      if (active) {
        setLookup(result);
      }
    });
    return () => {
      active = false;
    };
  }, [orderId, authReady, user?.uid]);

  useEffect(() => {
    applyPageSeo({
      title: `Order Confirmation — ${SITE_CONFIG.brandName}`,
      description: 'Verified order status and confirmation details.',
      canonicalUrl: `${window.location.origin}/order-confirmation/${encodeURIComponent(orderId)}`,
      ogType: 'website',
      jsonLd: null,
    });
  }, [orderId]);

  return (
    <div className="w-full bg-[#FBF8F4] px-4 sm:px-6 lg:px-10">
      {lookup ? (
        <OrderConfirmation
          lookup={lookup}
          onContinueShopping={() => onNavigateHome('collection')}
          onReturnToCart={onNavigateCart}
          onNavigateAccount={onNavigateAccount}
          onSignIn={() => {
            void signInWithGoogle();
          }}
          signingIn={authLoading}
        />
      ) : (
        <div className="max-w-xl mx-auto py-24 text-center text-sm text-[#78695D]">
          Verifying your order record...
        </div>
      )}
    </div>
  );
}
