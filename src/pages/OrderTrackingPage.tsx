import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';
import { Button } from '../components/Button';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { SITE_CONFIG } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import {
  fetchPersistedOrderById,
  listCustomerOrders,
  type PersistedOrderRecord,
} from '../services/firestoreOrderService';
import type { OrderLifecycleStatus } from '../services/phase6Validation';
import { formatPrice } from '../utils/catalog';
import { applyPageSeo } from '../utils/seo';

interface OrderTrackingPageProps {
  initialOrderId?: string;
  onNavigateAccount: () => void;
}

const TIMELINE_STAGES = [
  { id: 'placed', label: 'Order Placed', Icon: Check },
  { id: 'processing', label: 'Processing', Icon: Package },
  { id: 'shipped', label: 'Shipped', Icon: Truck },
  { id: 'out-for-delivery', label: 'Out for Delivery', Icon: MapPin },
  { id: 'delivered', label: 'Delivered', Icon: CheckCircle2 },
] as const;

function resolveStageIndex(status: OrderLifecycleStatus | null): number {
  if (!status) return -1;
  switch (status) {
    case 'pending':
    case 'confirmed':
      return 0;
    case 'processing':
      return 1;
    case 'shipped':
      return 2;
    case 'delivered':
      return 4;
    case 'cancelled':
    case 'returned':
      return -2;
  }
}

function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function OrderTrackingPage({
  initialOrderId,
  onNavigateAccount,
}: OrderTrackingPageProps) {
  const { user, authReady, authLoading, signInWithGoogle } = useAuth();
  const [inputOrderId, setInputOrderId] = useState(initialOrderId ?? '');
  const [lookupStatus, setLookupStatus] = useState<
    'idle' | 'loading' | 'found' | 'not-found' | 'auth-required'
  >('idle');
  const [trackedOrder, setTrackedOrder] = useState<PersistedOrderRecord | null>(null);
  const [recentOrders, setRecentOrders] = useState<PersistedOrderRecord[]>([]);

  useEffect(() => {
    applyPageSeo({
      title: `Track Your Order — ${SITE_CONFIG.brandName}`,
      description: 'Enter your order ID to view verified order status updates.',
      canonicalUrl: `${window.location.origin}/track-order`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  // Fetch authenticated customer's real orders so they can click to track easily
  useEffect(() => {
    if (!user?.uid) {
      setRecentOrders([]);
      return;
    }
    let cancelled = false;
    listCustomerOrders(user.uid)
      .then((orders) => {
        if (!cancelled) setRecentOrders(orders.slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setRecentOrders([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const performLookup = async (rawId: string) => {
    const trimmed = rawId.trim();
    if (!trimmed) return;

    if (!user) {
      setLookupStatus('auth-required');
      setTrackedOrder(null);
      return;
    }

    setLookupStatus('loading');
    const result = await fetchPersistedOrderById(trimmed);

    if (result.status === 'found') {
      setTrackedOrder(result.order);
      setLookupStatus('found');
      return;
    }

    // Fallback: match against customer's own human-readable orderNumber
    const matchingRecent = recentOrders.find(
      (order) =>
        order.orderNumber.toLowerCase() === trimmed.toLowerCase() ||
        order.orderId.toLowerCase() === trimmed.toLowerCase(),
    );
    if (matchingRecent) {
      setTrackedOrder(matchingRecent);
      setLookupStatus('found');
      return;
    }

    setTrackedOrder(null);
    setLookupStatus(result.status === 'auth-required' ? 'auth-required' : 'not-found');
  };

  useEffect(() => {
    if (initialOrderId && authReady) {
      setInputOrderId(initialOrderId);
      void performLookup(initialOrderId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId, authReady, user?.uid]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void performLookup(inputOrderId);
  };

  const activeStageIndex = resolveStageIndex(trackedOrder?.orderStatus ?? null);

  return (
    <section
      aria-labelledby="track-order-heading"
      className="w-full bg-[#FBF8F4] py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="rounded-[20px] bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-9 lg:p-12 shadow-[0_14px_40px_-28px_rgba(41,32,25,0.22)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center">
            {/* Left Side: Heading + Order ID Input Form */}
            <div className="lg:col-span-5 lg:pr-10 space-y-5">
              <div>
                <h1
                  id="track-order-heading"
                  className="font-serif text-[length:var(--type-page-size)] font-semibold leading-[1.1] tracking-[-0.015em] text-[#292019]"
                >
                  Track Your Order
                </h1>
                <p className="mt-2 text-sm sm:text-[15px] text-[#78695D] leading-relaxed">
                  Enter your order ID to view verified status updates for your signed-in account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Package
                    size={18}
                    strokeWidth={1.65}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C49A55]"
                  />
                  <label htmlFor="order-tracking-input" className="sr-only">
                    Order ID
                  </label>
                  <input
                    id="order-tracking-input"
                    type="text"
                    value={inputOrderId}
                    onChange={(e) => setInputOrderId(e.target.value)}
                    placeholder="Enter Order ID (e.g. SR-2026-...)"
                    className="w-full min-h-[48px] rounded-[8px] bg-[#FBF8F4] border border-[#E6DCD1] pl-10 pr-3.5 text-sm text-[#292019] placeholder:text-[#78695D]/80 focus:border-[#C49A55] focus:outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={lookupStatus === 'loading'}
                  disabled={!inputOrderId.trim()}
                >
                  <span>Track Order</span>
                  <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
                </Button>
              </form>

              {lookupStatus === 'auth-required' && (
                <div className="rounded-[12px] bg-[#F5EEE6] border border-[#E6DCD1] p-4 space-y-3">
                  <p className="text-xs sm:text-sm text-[#292019]">
                    For your privacy, please sign in with the Google account used to place your order.
                  </p>
                  <GoogleSignInButton
                    label="Continue with Google"
                    loading={authLoading}
                    onClick={() => {
                      void signInWithGoogle();
                    }}
                  />
                </div>
              )}

              {lookupStatus === 'not-found' && (
                <p
                  role="alert"
                  className="text-xs sm:text-sm text-[#8C3B2B] font-medium"
                >
                  No verified order matching “{inputOrderId.trim()}” was found on your signed-in account.
                </p>
              )}

              {user && recentOrders.length > 0 && (
                <div className="pt-2 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78695D]">
                    Your Recent Orders
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentOrders.map((order) => (
                      <button
                        key={order.orderId}
                        type="button"
                        onClick={() => {
                          setInputOrderId(order.orderId);
                          void performLookup(order.orderId);
                        }}
                        className={`rounded-[8px] border px-3 py-1.5 text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                          trackedOrder?.orderId === order.orderId
                            ? 'bg-[#402309] border-[#402309] text-[#FBF8F4]'
                            : 'bg-[#F5EEE6] border-[#E6DCD1] text-[#292019] hover:border-[#C49A55]'
                        }`}
                      >
                        {order.orderNumber}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Side: Horizontal Desktop / Vertical Mobile 5-Stage Timeline */}
            <div className="lg:col-span-7 lg:pl-10 lg:border-l lg:border-[#E6DCD1]">
              {trackedOrder && activeStageIndex === -2 ? (
                <div className="rounded-[14px] bg-[#F5EEE6] border border-[#E6DCD1] p-6 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C3B2B]">
                    Order {trackedOrder.orderStatus}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#292019]">
                    {trackedOrder.orderNumber}
                  </h2>
                  <p className="text-sm text-[#78695D]">{trackedOrder.deliveryNote}</p>
                </div>
              ) : (
                <ol
                  aria-label="Order progress timeline"
                  data-testid="order-tracking-timeline"
                  className="flex flex-col md:flex-row md:items-start justify-between gap-5 md:gap-0"
                >
                  {TIMELINE_STAGES.map((stage, idx) => {
                    const StageIcon = stage.Icon;
                    const isCompleted =
                      trackedOrder !== null && idx < activeStageIndex;
                    const isActive =
                      trackedOrder !== null && idx === activeStageIndex;
                    const isPending = trackedOrder === null || idx > activeStageIndex;

                    const timestampLabel =
                      trackedOrder === null
                        ? '—'
                        : idx === 0
                          ? formatShortDate(trackedOrder.orderDateIso)
                          : isActive
                            ? formatShortDate(trackedOrder.updatedAtIso)
                            : '—';

                    return (
                      <li
                        key={stage.id}
                        className="relative flex md:flex-col items-center md:items-center gap-4 md:gap-0 flex-1"
                      >
                        {/* Connector line on desktop */}
                        {idx < TIMELINE_STAGES.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`hidden md:block absolute top-6 left-[calc(50%+24px)] right-[calc(-50%+24px)] h-[2px] ${
                              trackedOrder !== null && idx < activeStageIndex
                                ? 'bg-[#A96C20]'
                                : 'bg-[#E6DCD1]'
                            }`}
                          />
                        )}

                        <span
                          className={`relative z-10 inline-flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors shrink-0 ${
                            isCompleted
                              ? 'bg-[#402309] border-[#402309] text-[#FBF8F4]'
                              : isActive
                                ? 'bg-[#C49A55] border-[#C49A55] text-[#FBF8F4] shadow-[0_6px_18px_-6px_rgba(196,154,85,0.65)]'
                                : 'bg-[#EFEAE4] border-[#E6DCD1] text-[#9A8E82]'
                          }`}
                        >
                          <StageIcon size={20} strokeWidth={1.85} aria-hidden="true" />
                        </span>

                        <div className="md:mt-3 md:text-center">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              isPending ? 'text-[#78695D]' : 'text-[#292019]'
                            }`}
                          >
                            {stage.label}
                          </p>
                          <p className="text-xs text-[#78695D] mt-0.5 tabular-nums">
                            {timestampLabel}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* Verified Order Summary Footer when found */}
              {trackedOrder && (
                <div className="mt-8 pt-6 border-t border-[#E6DCD1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A96C20]">
                      Verified Order · {trackedOrder.orderNumber}
                    </p>
                    <p className="text-sm text-[#292019]">
                      {trackedOrder.itemCount}{' '}
                      {trackedOrder.itemCount === 1 ? 'item' : 'items'} ·{' '}
                      <span className="font-semibold tabular-nums">
                        {formatPrice(trackedOrder.totalAmount, trackedOrder.currency)}
                      </span>{' '}
                      · {trackedOrder.paymentMethodLabel}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={onNavigateAccount}>
                    View in My Orders
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
