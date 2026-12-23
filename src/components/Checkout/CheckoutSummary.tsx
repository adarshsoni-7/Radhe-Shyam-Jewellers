import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getLineTotal, type CartLineItem } from '../../services/cartService';
import type { OrderPricingSummary } from '../../services/pricingService';
import { formatPrice } from '../../utils/catalog';
import { CouponInput } from '../Cart/CouponInput';

interface CheckoutSummaryProps {
  items: readonly CartLineItem[];
  pricing: OrderPricingSummary;
  onApplyCoupon: (code: string) => { ok: boolean; message: string };
  onRemoveCoupon: () => void;
}

export function CheckoutSummary({
  items,
  pricing,
  onApplyCoupon,
  onRemoveCoupon,
}: CheckoutSummaryProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <aside
      aria-labelledby="checkout-summary-heading"
      data-testid="checkout-summary"
      className="bg-[#F5EEE6]/70 border border-[#E6DCD1] p-5 sm:p-7 lg:sticky lg:top-8"
    >
      {/* Mobile Compact Toggle Header */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          aria-controls="checkout-summary-body"
          className="flex-1 flex items-center justify-between text-left py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
              ORDER SUMMARY ({pricing.itemCount})
            </p>
            <p className="text-xs text-[#78695D] mt-0.5">
              {mobileExpanded ? 'Hide items' : 'View items & promo code'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-serif text-xl tabular-nums text-[#292019]">
              {formatPrice(pricing.total, pricing.currency)}
            </span>
            {mobileExpanded ? (
              <ChevronUp size={18} strokeWidth={1.6} className="text-[#78695D]" />
            ) : (
              <ChevronDown size={18} strokeWidth={1.6} className="text-[#78695D]" />
            )}
          </div>
        </button>
      </div>

      {/* Desktop Heading */}
      <div className="hidden lg:block border-b border-[#E6DCD1] pb-4 mb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
          YOUR SELECTION
        </p>
        <h2
          id="checkout-summary-heading"
          className="mt-1 font-serif text-2xl font-normal text-[#292019]"
        >
          Order Summary
        </h2>
      </div>

      <div
        id="checkout-summary-body"
        className={`${mobileExpanded ? 'block mt-5 pt-5 border-t border-[#E6DCD1]' : 'hidden'} lg:block space-y-5`}
      >
        <ul className="divide-y divide-[#E6DCD1] max-h-72 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.lineId} className="py-3 first:pt-0 flex items-center gap-3.5">
              <img
                src={item.productImage}
                alt={item.productName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-14 h-16 object-contain bg-[#FBF8F4] border border-[#E6DCD1] p-1 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm text-[#292019] truncate">{item.productName}</p>
                {item.selectedVariants.length > 0 && (
                  <p className="text-[11px] text-[#78695D] truncate mt-0.5">
                    {item.selectedVariants.map((v) => v.optionLabel).join(' · ')}
                  </p>
                )}
                <p className="text-[11px] text-[#78695D] mt-0.5">Qty {item.quantity}</p>
              </div>
              <p className="text-sm font-medium tabular-nums text-[#292019] shrink-0">
                {formatPrice(getLineTotal(item), item.currency)}
              </p>
            </li>
          ))}
        </ul>

        <div className="border-t border-[#E6DCD1] pt-4">
          <CouponInput
            appliedCoupon={pricing.appliedCoupon}
            discountAmount={pricing.discountAmount}
            currency={pricing.currency}
            warningMessage={pricing.couponWarning}
            onApply={onApplyCoupon}
            onRemove={onRemoveCoupon}
          />
        </div>

        <dl className="space-y-2.5 border-t border-[#E6DCD1] pt-4 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#78695D]">Subtotal</dt>
            <dd className="font-medium tabular-nums text-[#292019]">
              {formatPrice(pricing.subtotal, pricing.currency)}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#78695D]">Discount</dt>
            <dd
              className={`font-medium tabular-nums ${
                pricing.discountAmount > 0 ? 'text-[#2E6B47]' : 'text-[#78695D]'
              }`}
            >
              {pricing.discountAmount > 0
                ? `−${formatPrice(pricing.discountAmount, pricing.currency)}`
                : formatPrice(0, pricing.currency)}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#78695D]">Shipping</dt>
            <dd className="text-[#292019] tabular-nums">{pricing.shippingLabel}</dd>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#78695D]">Taxes</dt>
            <dd className="text-right text-xs text-[#78695D] max-w-[180px]">
              {pricing.taxAmount !== null
                ? formatPrice(pricing.taxAmount, pricing.currency)
                : pricing.taxLabel}
            </dd>
          </div>
        </dl>

        <div className="border-t border-[#E6DCD1] pt-4 flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#78695D]">
            Total
          </span>
          <span
            data-testid="checkout-summary-total"
            className="font-serif text-2xl tabular-nums text-[#292019]"
          >
            {formatPrice(pricing.total, pricing.currency)}
          </span>
        </div>
      </div>
    </aside>
  );
}
