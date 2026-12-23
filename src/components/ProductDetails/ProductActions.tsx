import { forwardRef } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import type { ProductAvailability } from '../../data/products';
import { useWishlist } from '../../hooks/useWishlist';
import { formatPrice } from '../../utils/catalog';
import { Button, IconButton } from '../Button';

interface ProductActionsProps {
  productId?: string;
  productName?: string;
  availability: ProductAvailability;
  unitPrice: number;
  quantity: number;
  currency: string;
  isSubmitting: boolean;
  feedback: { type: 'error' | 'success'; message: string } | null;
  onAddToCart: () => void;
  onOpenBag: () => void;
}

export const ProductActions = forwardRef<HTMLDivElement, ProductActionsProps>(
  function ProductActions(
    {
      productId,
      productName,
      availability,
      unitPrice,
      quantity,
      currency,
      isSubmitting,
      feedback,
      onAddToCart,
      onOpenBag,
    },
    ref,
  ) {
    const { isWishlisted, toggleWishlist } = useWishlist();
    const isUnavailable = availability === 'out-of-stock';
    const lineTotal = formatPrice(unitPrice * quantity, currency);
    const saved = productId ? isWishlisted(productId) : false;

    return (
      <div ref={ref} className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={isUnavailable || isSubmitting}
            onClick={onAddToCart}
            className="flex-1"
          >
            <ShoppingBag size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {isUnavailable
                ? 'Currently Unavailable'
                : isSubmitting
                  ? 'Preparing Selection...'
                  : `Add to Bag · ${lineTotal}`}
            </span>
          </Button>

          {productId && (
            <IconButton
              label={
                saved
                  ? `Remove ${productName ?? 'item'} from wishlist`
                  : `Save ${productName ?? 'item'} to wishlist`
              }
              aria-pressed={saved}
              active={saved}
              onClick={() => toggleWishlist(productId)}
              className="w-12 h-12"
            >
              <Heart
                size={19}
                strokeWidth={1.7}
                fill={saved ? 'currentColor' : 'none'}
                className={saved ? 'text-[#402309]' : 'text-[#292019]'}
              />
            </IconButton>
          )}
        </div>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            data-testid="pdp-action-feedback"
            className={[
              'rounded-[10px] px-4 py-3 border text-xs leading-relaxed flex items-center justify-between gap-3',
              feedback.type === 'error'
                ? 'border-[#8C3B2B]/35 bg-[#8C3B2B]/5 text-[#8C3B2B]'
                : 'border-[#C49A55]/50 bg-[#F5EEE6] text-[#292019]',
            ].join(' ')}
          >
            <span>{feedback.message}</span>
            {feedback.type === 'success' && (
              <button
                type="button"
                onClick={onOpenBag}
                className="font-semibold underline underline-offset-4 hover:text-[#A96C20] whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Bag
              </button>
            )}
          </div>
        )}
      </div>
    );
  },
);
