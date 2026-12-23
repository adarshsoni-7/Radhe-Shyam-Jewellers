import { Lock } from 'lucide-react';
import type { OrderPricingSummary } from '../../services/pricingService';
import { formatPrice } from '../../utils/catalog';
import { getCheckoutPath } from '../../utils/router';
import { Button } from '../Button';
import { CouponInput } from './CouponInput';

interface CartSummaryProps {
  pricing: OrderPricingSummary;
  onApplyCoupon: (code: string) => { ok: boolean; message: string };
  onRemoveCoupon: () => void;
  onProceedToCheckout: () => void;
}

export function CartSummary({
  pricing,
  onApplyCoupon,
  onRemoveCoupon,
  onProceedToCheckout,
}: CartSummaryProps) {
  return (
    <aside
      aria-labelledby="order-summary-heading"
      data-testid="cart-order-summary"
      className="bg-[#F5EEE6]/70 border border-[#E6DCD1] p-6 sm:p-8 space-y-6 lg:sticky lg:top-8"
    >
      <div className="space-y-1 border-b border-[#E6DCD1] pb-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
          SUMMARY
        </p>
        <h2
          id="order-summary-heading"
          className="font-serif text-2xl font-normal text-[#292019]"
        >
          Order Summary
        </h2>
      </div>

      <CouponInput
        appliedCoupon={pricing.appliedCoupon}
        discountAmount={pricing.discountAmount}
        currency={pricing.currency}
        warningMessage={pricing.couponWarning}
        onApply={onApplyCoupon}
        onRemove={onRemoveCoupon}
      />

      <dl className="space-y-3 border-t border-[#E6DCD1] pt-5 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#78695D]">
            Subtotal ({pricing.itemCount} {pricing.itemCount === 1 ? 'piece' : 'pieces'})
          </dt>
          <dd data-testid="summary-subtotal" className="font-medium tabular-nums text-[#292019]">
            {formatPrice(pricing.subtotal, pricing.currency)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#78695D]">Discount</dt>
          <dd
            data-testid="summary-discount"
            className={`font-medium tabular-nums ${
              pricing.discountAmount > 0 ? 'text-[#2E6B47]' : 'text-[#78695D]'
            }`}
          >
            {pricing.discountAmount > 0
              ? `−${formatPrice(pricing.discountAmount, pricing.currency)}`
              : formatPrice(0, pricing.currency)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#78695D]">Shipping</dt>
          <dd className="text-right text-xs sm:text-sm text-[#292019]">
            {pricing.shippingLabel}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-[#78695D]">Taxes</dt>
          <dd className="text-right text-xs text-[#78695D] max-w-[190px]">
            {pricing.taxAmount !== null
              ? formatPrice(pricing.taxAmount, pricing.currency)
              : pricing.taxLabel}
          </dd>
        </div>
      </dl>

      <div className="border-t border-[#E6DCD1] pt-5 flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#78695D]">
            Estimated Total
          </p>
        </div>
        <p
          data-testid="summary-total"
          className="font-serif text-2xl sm:text-3xl tabular-nums text-[#292019]"
        >
          {formatPrice(pricing.total, pricing.currency)}
        </p>
      </div>

      <Button
        href={getCheckoutPath()}
        variant="primary"
        size="lg"
        className="w-full"
        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault();
          onProceedToCheckout();
        }}
      >
        Proceed to Checkout
      </Button>

      <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#78695D] pt-1">
        <Lock size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#C49A55]" />
        <p>
          Final prices, promotional eligibility, shipping, and applicable taxes are revalidated by
          our server prior to order creation.
        </p>
      </div>
    </aside>
  );
}
