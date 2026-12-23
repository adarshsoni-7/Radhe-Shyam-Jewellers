import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '../components/Button';
import { ProductCard } from '../components/ProductCard';
import { CURATED_COLLECTIONS, getCollectionBySlug } from '../data/collections';
import { FEATURED_PRODUCTS, type Product } from '../data/products';
import { SITE_CONFIG } from '../data/siteConfig';
import { buildCartItemPayload, type CartAdapterResult, type CartItemPayload } from '../utils/cartAdapter';
import { formatPrice } from '../utils/catalog';
import { getDefaultVariantSelections } from '../utils/pdp';
import { applyPageSeo } from '../utils/seo';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

interface ShopPageProps {
  initialCollectionSlug?: string;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (payload: CartItemPayload) => CartAdapterResult;
  onOpenBag: () => void;
  onClearCollectionFilter?: () => void;
}

const FINISH_FILTERS = [
  { id: 'antique-gold', label: 'Antique Gold Finish', match: 'antique gold' },
  { id: 'champagne-gold', label: 'Champagne Gold', match: 'champagne-gold' },
  { id: 'polished-gold', label: 'Polished Warm Gold', match: 'polished warm gold' },
] as const;

export function ShopPage({
  initialCollectionSlug,
  onSelectProduct,
  onAddToCart,
  onOpenBag,
  onClearCollectionFilter,
}: ShopPageProps) {
  const realPrices = useMemo(() => FEATURED_PRODUCTS.map((p) => p.price), []);
  const minCatalogPrice = Math.min(...realPrices);
  const maxCatalogPrice = Math.max(...realPrices);

  const [selectedCollections, setSelectedCollections] = useState<string[]>(() =>
    initialCollectionSlug && getCollectionBySlug(initialCollectionSlug)
      ? [initialCollectionSlug]
      : [],
  );
  const [selectedFinishes, setSelectedFinishes] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState<number>(minCatalogPrice);
  const [priceMax, setPriceMax] = useState<number>(maxCatalogPrice);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    if (initialCollectionSlug && getCollectionBySlug(initialCollectionSlug)) {
      setSelectedCollections([initialCollectionSlug]);
    } else if (!initialCollectionSlug) {
      setSelectedCollections([]);
    }
  }, [initialCollectionSlug]);

  useEffect(() => {
    const activeCollection =
      selectedCollections.length === 1 ? getCollectionBySlug(selectedCollections[0]) : undefined;
    applyPageSeo({
      title: activeCollection
        ? `${activeCollection.title} — ${SITE_CONFIG.brandName}`
        : `Shop All — ${SITE_CONFIG.brandName}`,
      description: 'Browse our complete collection of handcrafted crystal necklaces.',
      canonicalUrl: `${window.location.origin}/shop`,
      ogType: 'website',
      jsonLd: null,
    });
  }, [selectedCollections]);

  const filteredProducts = useMemo(() => {
    let list = [...FEATURED_PRODUCTS];

    if (selectedCollections.length > 0) {
      const allowedIds = new Set<string>();
      for (const slug of selectedCollections) {
        const col = getCollectionBySlug(slug);
        if (col) {
          col.productIds.forEach((id) => allowedIds.add(id));
        }
      }
      list = list.filter((p) => allowedIds.has(p.id));
    }

    list = list.filter((p) => p.price >= priceMin && p.price <= priceMax);

    if (selectedFinishes.length > 0) {
      list = list.filter((p) => {
        const finishText = `${p.specifications.finish ?? ''} ${p.finishNote}`.toLowerCase();
        return selectedFinishes.some((id) => {
          const def = FINISH_FILTERS.find((f) => f.id === id);
          return def ? finishText.includes(def.match) : false;
        });
      });
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        break;
    }

    return list;
  }, [selectedCollections, selectedFinishes, priceMin, priceMax, sortBy]);

  const toggleCollection = (slug: string) => {
    setSelectedCollections((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const toggleFinish = (id: string) => {
    setSelectedFinishes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const clearAllFilters = () => {
    setSelectedCollections([]);
    setSelectedFinishes([]);
    setPriceMin(minCatalogPrice);
    setPriceMax(maxCatalogPrice);
    onClearCollectionFilter?.();
  };

  const activeFilterCount =
    selectedCollections.length +
    selectedFinishes.length +
    (priceMin > minCatalogPrice || priceMax < maxCatalogPrice ? 1 : 0);

  const handleQuickAdd = (product: Product) => {
    const defaultVariants = getDefaultVariantSelections(product);
    const built = buildCartItemPayload(product, defaultVariants, 1);
    if (!built.ok) return;
    const result = onAddToCart(built.payload);
    if (result.ok) {
      onOpenBag();
    }
  };

  const headingLabel =
    selectedCollections.length === 1
      ? getCollectionBySlug(selectedCollections[0])?.title ?? 'Shop All'
      : 'Shop All';

  const priceSpan = Math.max(1, maxCatalogPrice - minCatalogPrice);
  const leftPct = ((priceMin - minCatalogPrice) / priceSpan) * 100;
  const rightPct = ((maxCatalogPrice - priceMax) / priceSpan) * 100;

  const filterPanelContent = (
    <div className="space-y-7">
      {/* Collections (Real derived collections) */}
      <div>
        <h2 className="font-serif text-lg font-semibold text-[#292019]">Collections</h2>
        <ul className="mt-3 space-y-2.5">
          {CURATED_COLLECTIONS.map((col) => {
            const checked = selectedCollections.includes(col.slug);
            return (
              <li key={col.id}>
                <label className="flex items-center gap-2.5 text-sm text-[#292019]/90 hover:text-[#402309] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCollection(col.slug)}
                    className="h-4 w-4 rounded-[4px] border-[#C49A55] accent-[#402309] cursor-pointer"
                  />
                  <span className="flex-1">{col.title}</span>
                  <span className="text-xs text-[#78695D] tabular-nums">
                    {col.productIds.length}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Price Dual-Range Slider using real min/max INR prices */}
      <div className="pt-6 border-t border-[#E6DCD1]">
        <h2 className="font-serif text-lg font-semibold text-[#292019]">Price</h2>
        <div className="mt-4 relative h-5 flex items-center">
          <div className="w-full h-[3px] rounded-full bg-[#E6DCD1]" />
          <div
            aria-hidden="true"
            className="absolute h-[3px] rounded-full bg-[#A96C20]"
            style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
          />
          <input
            type="range"
            aria-label="Minimum price"
            min={minCatalogPrice}
            max={maxCatalogPrice}
            step={10}
            value={priceMin}
            onChange={(e) => {
              const next = Math.min(Number(e.target.value), priceMax - 10);
              setPriceMin(Math.max(minCatalogPrice, next));
            }}
            className="range-slider-input absolute inset-0 w-full"
          />
          <input
            type="range"
            aria-label="Maximum price"
            min={minCatalogPrice}
            max={maxCatalogPrice}
            step={10}
            value={priceMax}
            onChange={(e) => {
              const next = Math.max(Number(e.target.value), priceMin + 10);
              setPriceMax(Math.min(maxCatalogPrice, next));
            }}
            className="range-slider-input absolute inset-0 w-full"
          />
        </div>
        <p className="mt-3 text-sm font-semibold tabular-nums text-[#292019]">
          {formatPrice(priceMin, '₹')} — {formatPrice(priceMax, '₹')}
        </p>
      </div>

      {/* Finish / Material (Real product specs only) */}
      <div className="pt-6 border-t border-[#E6DCD1]">
        <h2 className="font-serif text-lg font-semibold text-[#292019]">Finish</h2>
        <ul className="mt-3 space-y-2.5">
          {FINISH_FILTERS.map((finish) => {
            const checked = selectedFinishes.includes(finish.id);
            return (
              <li key={finish.id}>
                <label className="flex items-center gap-2.5 text-sm text-[#292019]/90 hover:text-[#402309] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFinish(finish.id)}
                    className="h-4 w-4 rounded-[4px] border-[#C49A55] accent-[#402309] cursor-pointer"
                  />
                  <span>{finish.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {activeFilterCount > 0 && (
        <div className="pt-4 border-t border-[#E6DCD1]">
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#402309] hover:text-[#A96C20] underline underline-offset-4 cursor-pointer"
          >
            Clear All Filters ({activeFilterCount})
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-labelledby="shop-page-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-14 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Desktop Left Filter Sidebar */}
          <aside
            aria-label="Filter products"
            className="hidden lg:block lg:col-span-3 lg:pr-7 lg:border-r lg:border-[#E6DCD1]"
          >
            <div className="sticky top-28">{filterPanelContent}</div>
          </aside>

          {/* Main Catalog Area */}
          <div className="lg:col-span-9">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6DCD1]">
              <div>
                <h1
                  id="shop-page-heading"
                  className="font-serif text-[length:var(--type-page-size)] font-semibold leading-[1.1] tracking-[-0.015em] text-[#292019]"
                >
                  {headingLabel}
                </h1>
                <p
                  data-testid="shop-product-count"
                  className="mt-1.5 text-sm text-[#78695D] tabular-nums"
                >
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Product' : 'Products'}
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto">
                {/* Mobile Filter Trigger */}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal size={15} strokeWidth={1.7} />
                  <span>
                    Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                  </span>
                </Button>

                <label htmlFor="shop-sort-select" className="sr-only">
                  Sort products
                </label>
                <select
                  id="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[40px] rounded-[8px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm font-semibold text-[#292019] focus:border-[#C49A55] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Sort By: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="my-12 rounded-[16px] bg-[#F5EEE6] border border-[#E6DCD1] p-10 text-center space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#292019]">
                  No Matching Pieces Found
                </h2>
                <p className="text-sm text-[#78695D] max-w-md mx-auto">
                  Adjust your collection, finish, or price filters to explore our handcrafted crystal necklaces.
                </p>
                <Button variant="primary" size="md" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div
                data-testid="shop-product-grid"
                className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-7"
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={onSelectProduct}
                    onQuickAdd={handleQuickAdd}
                    showAddToCart
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="lg:hidden fixed inset-0 z-50 flex justify-end bg-[#292019]/40 backdrop-blur-[2px]"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            data-lenis-prevent
            className="w-full max-w-[340px] h-full bg-[#FBF8F4] border-l border-[#E6DCD1] flex flex-col justify-between p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E6DCD1]">
                <h2 className="font-serif text-xl font-semibold text-[#292019]">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex items-center justify-center w-10 h-10 -mr-2 rounded-full text-[#292019] hover:text-[#A96C20] cursor-pointer"
                >
                  <X size={20} strokeWidth={1.6} />
                </button>
              </div>
              {filterPanelContent}
            </div>

            <div className="pt-6 mt-6 border-t border-[#E6DCD1] grid grid-cols-2 gap-3">
              <Button variant="secondary" size="md" onClick={clearAllFilters}>
                Clear All
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => setMobileFilterOpen(false)}
              >
                Apply ({filteredProducts.length})
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
