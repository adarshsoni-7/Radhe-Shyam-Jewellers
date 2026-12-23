import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { getLineTotal, type CartLineItem } from '../../services/cartService';
import {
  formatAddressSummary,
  type CheckoutFormData,
} from '../../services/checkoutService';
import { PAYMENT_METHOD_OPTIONS } from '../../services/paymentService';
import type { OrderPricingSummary } from '../../services/pricingService';
import { formatPrice } from '../../utils/catalog';
import { Button } from '../Button';
import { GoogleSignInButton } from '../GoogleSignInButton';

interface OrderReviewProps {
  items: readonly CartLineItem[];
  formData: CheckoutFormData;
  pricing: OrderPricingSummary;
  isSignedIn: boolean;
  signedInEmail: string | null;
  authLoading: boolean;
  authError: string | null;
  submitting: boolean;
  orderError: string | null;
  onSignIn: () => void;
  onBackToEdit: () => void;
  onPlaceOrder: () => void;
}

export function OrderReview({
  items,
  formData,
  pricing,
  isSignedIn,
  signedInEmail,
  authLoading,
  authError,
  submitting,
  orderError,
  onSignIn,
  onBackToEdit,
  onPlaceOrder,
}: OrderReviewProps) {
  const paymentMethod = PAYMENT_METHOD_OPTIONS.find(
    (option) => option.id === formData.paymentMethodId,
  );
  const isCod = formData.paymentMethodId === 'cod';

  return (
    <section
      aria-labelledby="order-review-heading"
      data-testid="final-order-review"
      className="bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8 space-y-7"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E6DCD1] pb-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C49A55]">
            FINAL ORDER REVIEW
          </p>
          <h2
            id="order-review-heading"
            className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#292019]"
          >
            Review Your Order
          </h2>
        </div>

        <button
          type="button"
          onClick={onBackToEdit}
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Edit Information</span>
        </button>
      </div>

      {/* Customer & Delivery Details Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 sm:p-5 space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            CONTACT
          </p>
          <p className="font-medium text-sm text-[#292019]">{formData.contact.fullName}</p>
          <p className="text-xs text-[#78695D] break-all">{formData.contact.email}</p>
          <p className="text-xs text-[#78695D]">{formData.contact.mobile}</p>
        </div>

        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 sm:p-5 space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            DELIVERY ADDRESS
          </p>
          <p className="font-medium text-sm text-[#292019]">{formData.address.fullName}</p>
          <p className="text-xs leading-relaxed text-[#78695D]">
            {formatAddressSummary(formData.address)}
          </p>
          <p className="text-xs text-[#78695D]">Mobile: {formData.address.mobile}</p>
        </div>

        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 sm:p-5 space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            SHIPPING METHOD
          </p>
          <p className="font-medium text-sm text-[#292019]">
            {pricing.selectedShipping?.name ?? 'Standard Insured Delivery'}
          </p>
          <p className="text-xs text-[#78695D]">
            {pricing.selectedShipping?.priceDisplay ?? 'Calculated at checkout'}
          </p>
        </div>

        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] p-4 sm:p-5 space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            PAYMENT METHOD
          </p>
          <p className="font-medium text-sm text-[#292019]">
            {paymentMethod?.label ?? formData.paymentMethodId}
          </p>
          <p className="text-xs text-[#78695D]">{paymentMethod?.subtitle}</p>
        </div>
      </div>

      {/* Reviewed Pieces */}
      <div className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#78695D]">
          Pieces in This Order ({pricing.itemCount})
        </h3>
        <ul className="divide-y divide-[#E6DCD1] border-y border-[#E6DCD1]">
          {items.map((item) => (
            <li key={item.lineId} className="py-4 flex items-center gap-4">
              <img
                src={item.productImage}
                alt={item.productName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-14 h-18 object-contain bg-[#F5EEE6] border border-[#E6DCD1] p-1 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-serif text-base text-[#292019]">{item.productName}</p>
                {item.selectedVariants.length > 0 && (
                  <p className="text-xs text-[#78695D]">
                    {item.selectedVariants
                      .map((variant) => `${variant.groupName}: ${variant.optionLabel}`)
                      .join(' · ')}
                  </p>
                )}
                <p className="text-xs text-[#78695D] tabular-nums">
                  {formatPrice(item.unitPrice, item.currency)} × {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium tabular-nums text-[#292019] shrink-0">
                {formatPrice(getLineTotal(item), item.currency)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Reviewed Totals */}
      <dl className="space-y-2.5 text-sm">
        <div className="flex items-baseline justify-between">
          <dt className="text-[#78695D]">Subtotal</dt>
          <dd className="font-medium tabular-nums text-[#292019]">
            {formatPrice(pricing.subtotal, pricing.currency)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-[#78695D]">Discount</dt>
          <dd className="font-medium tabular-nums text-[#292019]">
            {pricing.discountAmount > 0
              ? `−${formatPrice(pricing.discountAmount, pricing.currency)}`
              : formatPrice(0, pricing.currency)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-[#78695D]">Shipping</dt>
          <dd className="text-[#292019]">{pricing.shippingLabel}</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-[#78695D]">Taxes</dt>
          <dd className="text-xs text-[#78695D]">
            {pricing.taxAmount !== null
              ? formatPrice(pricing.taxAmount, pricing.currency)
              : pricing.taxLabel}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-[#E6DCD1] pt-3.5">
          <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#292019]">
            Final Order Total
          </dt>
          <dd className="font-serif text-2xl tabular-nums text-[#292019]">
            {formatPrice(pricing.total, pricing.currency)}
          </dd>
        </div>
      </dl>

      {/* Account Verification Gate for Order Persistence */}
      {!isSignedIn ? (
        <div
          data-testid="checkout-signin-gate"
          className="bg-[#F5EEE6] border border-[#C49A55]/60 p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C6D3F]">
              VERIFIED ACCOUNT REQUIRED TO PLACE ORDER
            </p>
            <p className="text-sm leading-relaxed text-[#292019]">
              Sign in with Google so your order receipt, delivery tracking, and inventory
              reservation are securely linked to your private account.
            </p>
          </div>
          {authError && (
            <p role="alert" className="text-xs text-[#8C3B2B]">
              {authError}
            </p>
          )}
          <GoogleSignInButton
            label="Sign in with Google to Place Order"
            loading={authLoading}
            onClick={onSignIn}
          />
        </div>
      ) : (
        <div className="bg-[#F5EEE6]/55 border border-[#E6DCD1] px-4 py-3.5 flex items-start gap-2.5 text-xs text-[#292019]/85">
          <ShieldCheck size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#C49A55]" />
          <p className="leading-relaxed">
            Placing verified order under <span className="font-medium text-[#292019]">{signedInEmail}</span>.{' '}
            {isCod
              ? 'Your Cash on Delivery order will be confirmed immediately and inventory will be reserved.'
              : 'Your piece will be reserved in our atelier with payment marked awaiting authorization—no card or UPI credentials are collected on this screen.'}
          </p>
        </div>
      )}

      {orderError && (
        <div
          role="alert"
          className="bg-[#FDF4F2] border border-[#8C3B2B]/40 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#8C3B2B]"
        >
          <AlertCircle size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" />
          <p>{orderError}</p>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Button type="button" variant="secondary" size="md" onClick={onBackToEdit}>
          Back to Details
        </Button>

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={!isSignedIn || submitting}
          onClick={onPlaceOrder}
          className="gap-2"
        >
          <Lock size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>
            {submitting
              ? 'Confirming Order...'
              : isCod
                ? 'Confirm Order (Cash on Delivery)'
                : 'Reserve Order & Continue'}
          </span>
        </Button>
      </div>
    </section>
  );
}
