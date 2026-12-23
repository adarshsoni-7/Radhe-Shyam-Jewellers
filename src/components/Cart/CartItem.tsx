import { Trash2 } from 'lucide-react';
import { FEATURED_PRODUCTS } from '../../data/products';
import { getLineTotal, type CartLineItem } from '../../services/cartService';
import { formatPrice } from '../../utils/catalog';
import { getProductPath } from '../../utils/router';
import { QuantityControl } from './QuantityControl';

interface CartItemProps {
  item: CartLineItem;
  compact?: boolean;
  onUpdateQuantity: (lineId: string, nextQuantity: number) => void;
  onUpdateVariant?: (lineId: string, groupId: string, optionId: string) => void;
  onRemove: (lineId: string) => void;
  onNavigateProduct: (slug: string) => void;
}

export function CartItem({
  item,
  compact = false,
  onUpdateQuantity,
  onUpdateVariant,
  onRemove,
  onNavigateProduct,
}: CartItemProps) {
  const catalogProduct = FEATURED_PRODUCTS.find((product) => product.id === item.productId);
  const lineTotal = getLineTotal(item);
  const productPath = getProductPath(item.productSlug);

  const handleProductClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigateProduct(item.productSlug);
  };

  return (
    <article
      data-testid="cart-line-item"
      className={`flex gap-4 sm:gap-6 ${compact ? 'py-4 first:pt-0' : 'py-6 first:pt-0'}`}
    >
      <a
        href={productPath}
        onClick={handleProductClick}
        aria-label={`View ${item.productName}`}
        className={`shrink-0 bg-[#F5EEE6] border border-[#E6DCD1] p-1.5 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
          compact ? 'w-16 h-20' : 'w-24 h-30 sm:w-28 sm:h-36'
        }`}
      >
        <img
          src={item.productImage}
          alt={item.productName}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </a>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {!compact && (
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#78695D]">
                  {item.crystalType}
                </p>
              )}
              <h3 className={`font-serif text-[#292019] leading-snug ${compact ? 'text-base' : 'text-lg sm:text-xl mt-0.5'}`}>
                <a
                  href={productPath}
                  onClick={handleProductClick}
                  className="hover:text-[#C49A55] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                >
                  {item.productName}
                </a>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onRemove(item.lineId)}
              aria-label={`Remove ${item.productName} from cart`}
              className="inline-flex items-center gap-1.5 text-xs text-[#78695D] hover:text-[#8C3B2B] transition-colors py-1 px-1.5 -mr-1.5 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <Trash2 size={15} strokeWidth={1.5} />
              {!compact && <span className="hidden sm:inline">Remove</span>}
            </button>
          </div>

          {item.selectedVariants.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
              {item.selectedVariants.map((variant) => {
                const variantGroup = catalogProduct?.variants.find(
                  (group) => group.id === variant.groupId,
                );
                const availableOptions =
                  variantGroup?.options.filter((opt) => opt.available) ?? [];

                if (!compact && onUpdateVariant && availableOptions.length > 1) {
                  return (
                    <label
                      key={variant.groupId}
                      className="inline-flex items-center gap-2 text-xs text-[#78695D]"
                    >
                      <span>{variant.groupName}:</span>
                      <select
                        value={variant.optionId}
                        onChange={(event) =>
                          onUpdateVariant(item.lineId, variant.groupId, event.target.value)
                        }
                        aria-label={`${variant.groupName} for ${item.productName}`}
                        className="min-h-[34px] bg-[#FBF8F4] border border-[#E6DCD1] px-2 py-1 text-xs text-[#292019] focus:border-[#C49A55] focus:outline-none cursor-pointer"
                      >
                        {availableOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                            {opt.priceAdjustment && opt.priceAdjustment > 0
                              ? ` (+${formatPrice(opt.priceAdjustment, item.currency)})`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }

                return (
                  <span key={variant.groupId} className="text-xs text-[#78695D]">
                    {variant.groupName}:{' '}
                    <span className="text-[#292019]">{variant.optionLabel}</span>
                  </span>
                );
              })}
            </div>
          )}

          <p className="text-xs text-[#78695D] tabular-nums">
            Unit price: {formatPrice(item.unitPrice, item.currency)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <QuantityControl
            quantity={item.quantity}
            maxQuantity={item.maxQuantity}
            itemName={item.productName}
            compact={compact}
            onChange={(nextQty) => onUpdateQuantity(item.lineId, nextQty)}
          />

          <div className="text-right">
            {!compact && (
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#78695D]">Line Total</p>
            )}
            <p
              data-testid="cart-line-total"
              className={`font-medium tabular-nums text-[#292019] ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}
            >
              {formatPrice(lineTotal, item.currency)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
