import { ArrowRight } from 'lucide-react';
import type { Product } from '../data/products';
import { getShopPath } from '../utils/router';
import { ProductCard } from './ProductCard';

interface FeaturedCollectionProps {
  heading: string;
  subheading: string;
  products: readonly Product[];
  onSelectProduct: (product: Product) => void;
  onNavigateHref?: (href: string) => void;
}

export function FeaturedCollection({
  heading,
  subheading,
  products,
  onSelectProduct,
  onNavigateHref,
}: FeaturedCollectionProps) {
  return (
    <section
      id="collection"
      aria-labelledby="featured-collection-heading"
      className="scroll-mt-20 w-full bg-[#FBF8F4] border-t border-[#E6DCD1] py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div
          data-animate-item
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A96C20]">
              HANDCRAFTED CRYSTAL
            </p>
            <h2
              id="featured-collection-heading"
              className="mt-2 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]"
            >
              {heading}
            </h2>
            <p className="mt-2.5 text-[length:var(--type-body-size)] font-normal leading-relaxed text-[#78695D]">
              {subheading}
            </p>
          </div>

          {onNavigateHref && (
            <a
              href={getShopPath()}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onNavigateHref(getShopPath());
              }}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#402309] hover:text-[#A96C20] transition-colors py-1 self-start sm:self-auto"
            >
              <span>Shop All</span>
              <ArrowRight
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className="transition-transform duration-250 group-hover:translate-x-1"
              />
            </a>
          )}
        </div>

        <div
          data-testid="featured-product-grid"
          className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7"
        >
          {products.map((product) => (
            <div key={product.id} data-animate-item>
              <ProductCard
                product={product}
                onSelect={onSelectProduct}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
