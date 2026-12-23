import { useEffect } from 'react';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '../components/Button';
import { FEATURED_PRODUCTS, type Product } from '../data/products';
import { SITE_CONFIG } from '../data/siteConfig';
import { useWishlist } from '../hooks/useWishlist';
import { buildCartItemPayload, type CartAdapterResult, type CartItemPayload } from '../utils/cartAdapter';
import { formatPrice } from '../utils/catalog';
import { getDefaultVariantSelections } from '../utils/pdp';
import { getProductPath } from '../utils/router';
import { applyPageSeo } from '../utils/seo';

interface WishlistPageProps {
  onSelectProduct: (product: Product) => void;
  onNavigateCollections: () => void;
  onAddToCart: (payload: CartItemPayload) => CartAdapterResult;
  onOpenBag: () => void;
}

export function WishlistPage({
  onSelectProduct,
  onNavigateCollections,
  onAddToCart,
  onOpenBag,
}: WishlistPageProps) {
  const { productIds, removeFromWishlist, clearWishlist } = useWishlist();

  useEffect(() => {
    applyPageSeo({
      title: `My Wishlist — ${SITE_CONFIG.brandName}`,
      description: 'Your saved crystal necklaces and wishlist pieces.',
      canonicalUrl: `${window.location.origin}/wishlist`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  const savedProducts = productIds
    .map((id) => FEATURED_PRODUCTS.find((p) => p.id === id))
    .filter((item): item is Product => Boolean(item));

  const handleMoveToBag = (product: Product) => {
    const defaultVariants = getDefaultVariantSelections(product);
    const built = buildCartItemPayload(product, defaultVariants, 1);
    if (!built.ok) return;
    const res = onAddToCart(built.payload);
    if (res.ok) {
      onOpenBag();
    }
  };

  return (
    <section
      aria-labelledby="wishlist-page-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-14 lg:py-18"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6DCD1]">
          <div>
            <h1
              id="wishlist-page-heading"
              className="font-serif text-[length:var(--type-page-size)] font-semibold leading-[1.1] tracking-[-0.015em] text-[#292019]"
            >
              My Wishlist
            </h1>
            <p className="mt-1.5 text-sm text-[#78695D] tabular-nums">
              {savedProducts.length}{' '}
              {savedProducts.length === 1 ? 'Saved Piece' : 'Saved Pieces'}
            </p>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs font-semibold text-[#78695D] hover:text-[#402309] underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Clear Wishlist
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div
            data-testid="wishlist-empty-state"
            className="my-12 max-w-xl mx-auto rounded-[18px] bg-[#F5EEE6] border border-[#E6DCD1] px-8 py-14 text-center space-y-4"
          >
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FBF8F4] border border-[#E6DCD1] text-[#C49A55] mx-auto">
              <Heart size={22} strokeWidth={1.6} />
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#292019]">
              Your Wishlist Is Waiting.
            </h2>
            <p className="text-sm text-[#78695D] leading-relaxed">
              Save your favourite handcrafted crystal necklaces here to revisit or add to your bag anytime.
            </p>
            <div className="pt-2">
              <Button variant="primary" size="lg" onClick={onNavigateCollections}>
                <span>Explore Collection</span>
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : (
          <div
            data-testid="wishlist-grid"
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7"
          >
            {savedProducts.map((product) => (
              <article key={product.id} className="flex flex-col h-full">
                <a
                  href={getProductPath(product.slug)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onSelectProduct(product);
                  }}
                  className="block overflow-hidden rounded-[14px] bg-[#F0E6DC] border border-[#E6DCD1] p-2.5 aspect-[4/5]"
                >
                  <div className="h-full w-full overflow-hidden rounded-[10px] bg-[#FBF8F4]">
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </a>

                <div className="pt-3.5 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold tracking-[0.04em] text-[#78695D] line-clamp-1">
                    {product.crystalType}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#292019] leading-snug">
                    <a
                      href={getProductPath(product.slug)}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                        e.preventDefault();
                        onSelectProduct(product);
                      }}
                      className="hover:text-[#A96C20] transition-colors"
                    >
                      {product.name}
                    </a>
                  </h2>
                  <p className="mt-1.5 text-[15px] font-semibold tabular-nums text-[#292019]">
                    {formatPrice(product.price, product.currency)}
                  </p>

                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <Button
                      variant="action"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleMoveToBag(product)}
                    >
                      <ShoppingBag size={14} strokeWidth={1.7} />
                      <span>Add to Cart</span>
                    </Button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-[8px] border border-[#E6DCD1] text-[#78695D] hover:text-[#8C3B2B] hover:border-[#8C3B2B]/40 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={15} strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
