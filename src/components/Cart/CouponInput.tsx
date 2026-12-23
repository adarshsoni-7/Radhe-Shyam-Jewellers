import { useState, type FormEvent } from 'react';
import { Tag, X } from 'lucide-react';
import type { CouponRule } from '../../services/pricingService';
import { formatPrice } from '../../utils/catalog';

interface CouponInputProps {
  appliedCoupon: CouponRule | null;
  discountAmount: number;
  currency: string;
  warningMessage?: string | null;
  onApply: (code: string) => { ok: boolean; message: string };
  onRemove: () => void;
}

export function CouponInput({
  appliedCoupon,
  discountAmount,
  currency,
  warningMessage,
  onApply,
  onRemove,
}: CouponInputProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onApply(code);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setCode('');
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="cart-coupon-input"
          className="text-xs font-medium uppercase tracking-[0.14em] text-[#78695D]"
        >
          Promotional Code
        </label>
        <span className="text-[11px] text-[#78695D]">Preview: WELCOME10</span>
      </div>

      {appliedCoupon ? (
        <div
          data-testid="applied-coupon-banner"
          className="flex items-center justify-between gap-3 bg-[#FBF8F4] border border-[#C49A55]/60 px-3.5 py-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Tag size={15} strokeWidth={1.6} className="text-[#C49A55] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-[0.06em] text-[#292019] truncate">
                {appliedCoupon.code} · {appliedCoupon.label}
              </p>
              <p className="text-[11px] text-[#78695D] tabular-nums">
                Saving {formatPrice(discountAmount, currency)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              onRemove();
            }}
            aria-label={`Remove promotional code ${appliedCoupon.code}`}
            className="inline-flex items-center justify-center w-8 h-8 text-[#78695D] hover:text-[#292019] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex items-stretch gap-2">
          <input
            id="cart-coupon-input"
            type="text"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter promo code"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error || warningMessage ? 'coupon-feedback' : undefined}
            className="flex-1 min-w-0 min-h-[44px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm uppercase tracking-[0.05em] text-[#292019] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 bg-[#292019] text-[#FBF8F4] text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#3A352F] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
          >
            Apply
          </button>
        </form>
      )}

      {(error || warningMessage) && (
        <p
          id="coupon-feedback"
          role="alert"
          className="text-xs leading-relaxed text-[#8C3B2B]"
        >
          {error ?? warningMessage}
        </p>
      )}
    </div>
  );
}
