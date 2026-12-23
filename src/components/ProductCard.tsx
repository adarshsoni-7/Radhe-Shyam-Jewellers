import { useState, type MouseEvent } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../data/products';
import { useWishlist } from '../hooks/useWishlist';
import { formatPrice } from '../utils/catalog';
import { getProductPath } from '../utils/router';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd?: (product: Product) => void;
  showAddToCart?: boolean;
}

export function ProductCard({
  product,
  onSelect,
  onQuickAdd,
  showAddToCart = false,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const { isWishlisted, toggleWishlist } = useWishlist();

  const saved = isWishlisted(product.id);
  const productHref = getProductPath(product.slug);

  const secondaryImage = product.images[1];
  const hasSecondaryPhoto = Boolean(
    secondaryImage &&
      secondaryImage.src !== product.image &&
      !secondaryFailed,
  );

  const hasDiscount =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  const discountPercent = hasDiscount && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onSelect(product);
  };

  const handleWishlistToggle = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article className="product-card group flex flex-col h-full">
      <div className="relative">
        <a
          href={productHref}
          onClick={handleNavigate}
          aria-label={`View ${product.name}`}
          className="block w-full text-left cursor-pointer rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
        >
          <div className="product-card-frame relative aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-[#F0E6DC] border border-[#E6DCD1]/90 p-2.5 sm:p-3">
            {imageFailed ? (
              <div className="h-full w-full rounded-[10px] flex flex-col items-center justify-center bg-[#FBF8F4] p-6 text-center">
                <span className="font-serif text-base text-[#292019]">{product.name}</span>
                <span className="mt-1 text-xs text-[#78695D]">{product.crystalType}</span>
              </div>
            ) : (
              <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#FBF8F4]">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="product-card-primary h-full w-full object-contain"
                />

                {hasSecondaryPhoto && secondaryImage && (
                  <img
                    src={secondaryImage.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setSecondaryFailed(true)}
                    className={[
                      'product-card-secondary pointer-events-none absolute inset-0 h-full w-full bg-[#FBF8F4]',
                      secondaryImage.fit === 'cover'
                        ? 'object-cover object-center'
                        : 'object-contain',
                    ].join(' ')}
                  />
                )}
              </div>
            )}

            {/* Genuine discount badge ONLY when originalPrice > price */}
            {hasDiscount && discountPercent > 0 && (
              <span className="pointer-events-none absolute top-4 left-4 rounded-[6px] bg-[#402309] px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#FBF8F4]">
                −{discountPercent}%
              </span>
            )}

            {/* Hover quick-view hint (strictly hover-capable devices via CSS) */}
            <span
              aria-hidden="true"
              className="product-card-hint pointer-events-none absolute bottom-4 right-4 rounded-[6px] bg-[#FBF8F4]/95 border border-[#C49A55]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#292019]"
            >
              Quick View
            </span>
          </div>
        </a>

        {/* Circular Wishlist Toggle Button */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          data-testid={`wishlist-toggle-${product.id}`}
          className={`absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full border shadow-[0_4px_12px_-6px_rgba(41,32,25,0.28)] cursor-pointer transition-[background-color,border-color,color,transform] duration-250 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
            saved
              ? 'bg-[#402309] border-[#402309] text-[#FBF8F4]'
              : 'bg-[#FBF8F4]/94 border-[#E6DCD1] text-[#292019] hover:border-[#C49A55] hover:text-[#A96C20]'
          }`}
        >
          <Heart size={16} strokeWidth={1.7} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="pt-3.5 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold tracking-[0.04em] text-[#78695D] line-clamp-1">
          {product.crystalType}
        </p>

        <h3 className="mt-1 mb-2.5 font-serif text-[length:var(--type-card-title-size)] font-semibold leading-snug text-[#292019]">
          <a
            href={productHref}
            onClick={handleNavigate}
            className="hover:text-[#A96C20] transition-colors duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            {product.name}
          </a>
        </h3>

        <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 border-t border-[#E6DCD1]">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-[length:var(--type-price-size)] font-semibold tabular-nums text-[#292019]">
              {formatPrice(product.price, product.currency)}
            </span>
            {hasDiscount && product.originalPrice && (
              <span className="text-xs line-through tabular-nums text-[#78695D]">
                {formatPrice(product.originalPrice, product.currency)}
              </span>
            )}
          </div>

          {showAddToCart && onQuickAdd ? (
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              disabled={product.availability === 'out-of-stock'}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F0E6DC] border border-[#E6DCD1] px-3 py-2 text-xs font-semibold text-[#292019] hover:bg-[#E6DCD1] hover:border-[#C49A55]/70 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <ShoppingBag size={13} strokeWidth={1.7} />
              <span>{product.availability === 'out-of-stock' ? 'Sold Out' : 'Add to Cart'}</span>
            </button>
          ) : (
            <a
              href={productHref}
              onClick={handleNavigate}
              aria-label={`View Product: ${product.name}`}
              className="product-card-cta text-xs font-semibold tracking-[0.03em] text-[#402309] hover:text-[#A96C20] underline underline-offset-4 decoration-[#E6DCD1] hover:decoration-[#C49A55] transition-colors duration-250 py-1.5 px-0.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              View Product
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
