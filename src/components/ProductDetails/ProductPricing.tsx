import type { ProductAvailability } from '../../data/products';
import { formatPrice } from '../../utils/catalog';
import type { EffectivePricing } from '../../utils/pdp';

interface ProductPricingProps {
  pricing: EffectivePricing;
  currency: string;
  availability: ProductAvailability;
}

const AVAILABILITY_LABEL: Record<ProductAvailability, string> = {
  'in-stock': 'In Stock · Ready for Atelier Preparation',
  'low-stock': 'Limited Quantity Available',
  'out-of-stock': 'Currently Unavailable',
};

export function ProductPricing({
  pricing,
  currency,
  availability,
}: ProductPricingProps) {
  return (
    <div className="pt-4 pb-5 border-y border-[#E6DCD1] space-y-2">
      <div className="flex flex-wrap items-baseline gap-3">
        <span
          data-testid="pdp-unit-price"
          className="text-2xl font-medium tabular-nums text-[#292019]"
        >
          {formatPrice(pricing.unitPrice, currency)}
        </span>

        {pricing.originalPrice !== null && pricing.discountPercent !== null && (
          <>
            <span className="text-base tabular-nums text-[#78695D] line-through">
              {formatPrice(pricing.originalPrice, currency)}
            </span>
            <span className="text-xs font-medium tracking-[0.06em] text-[#C49A55]">
              Save {pricing.discountPercent}%
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={
            availability === 'out-of-stock'
              ? 'font-medium text-[#8C3B2B]'
              : 'font-medium text-[#292019]/80'
          }
        >
          {AVAILABILITY_LABEL[availability]}
        </span>
        <span aria-hidden="true" className="text-[#78695D]">
          ·
        </span>
        <span className="text-[#78695D]">Inclusive of presentation box</span>
      </div>
    </div>
  );
}
