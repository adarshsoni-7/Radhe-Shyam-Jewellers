import type { Product } from '../../data/products';
import { ProductCard } from '../ProductCard';

interface RelatedProductsProps {
  products: readonly Product[];
  onNavigateProduct: (slug: string) => void;
}

export function RelatedProducts({
  products,
  onNavigateProduct,
}: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-[#E6DCD1]"
    >
      <div className="max-w-xl">
        <p className="text-[11px] font-medium tracking-[0.2em] text-[#78695D]">
          CURATED PAIRINGS
        </p>
        <h2
          id="related-products-heading"
          className="mt-3 font-serif text-3xl font-normal text-[#292019]"
        >
          You May Also Love
        </h2>
      </div>

      <div
        data-testid="related-products-grid"
        className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={(selected) => onNavigateProduct(selected.slug)}
          />
        ))}
      </div>
    </section>
  );
}
