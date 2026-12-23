import type { ProductAvailability } from '../../data/products';
import { formatPrice } from '../../utils/catalog';
import { Button } from '../Button';

interface MobilePurchaseBarProps {
  visible: boolean;
  productName: string;
  unitPrice: number;
  currency: string;
  availability: ProductAvailability;
  isSubmitting: boolean;
  onAddToCart: () => void;
}

export function MobilePurchaseBar({
  visible,
  productName,
  unitPrice,
  currency,
  availability,
  isSubmitting,
  onAddToCart,
}: MobilePurchaseBarProps) {
  if (!visible) {
    return null;
  }

  const isUnavailable = availability === 'out-of-stock';

  return (
    <div
      role="region"
      aria-label="Quick purchase bar"
      data-testid="mobile-purchase-bar"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FBF8F4]/96 backdrop-blur-sm border-t border-[#E6DCD1] px-4 py-2.5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-serif text-sm text-[#292019] truncate">{productName}</p>
          <p className="text-xs font-medium tabular-nums text-[#78695D]">
            {formatPrice(unitPrice, currency)}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={isUnavailable || isSubmitting}
          onClick={onAddToCart}
          className="shrink-0"
        >
          {isUnavailable ? 'Unavailable' : isSubmitting ? 'Adding...' : 'Add to Bag'}
        </Button>
      </div>
    </div>
  );
}
