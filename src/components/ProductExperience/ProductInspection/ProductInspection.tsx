import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Product } from '../../../data/products';
import { prefersReducedMotion } from '../../Motion/animationConfig';
import { ClosureInspection } from './ClosureInspection';
import { CraftsmanshipDetails } from './CraftsmanshipDetails';
import { CrystalClarity } from './CrystalClarity';
import {
  getProductInspectionCategories,
  type InspectionCategoryId,
} from './inspectionData';
import { WornAppearance } from './WornAppearance';

interface ProductInspectionProps {
  product: Product;
}

export function ProductInspection({ product }: ProductInspectionProps) {
  const categories = useMemo(() => getProductInspectionCategories(product), [product]);
  const [activeId, setActiveId] = useState<InspectionCategoryId>(
    () => categories[0]?.id ?? 'clarity',
  );
  const [photoIndex, setPhotoIndex] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveId(categories[0]?.id ?? 'clarity');
    setPhotoIndex(0);
  }, [categories]);

  const activeCategory =
    categories.find((cat) => cat.id === activeId) ?? categories[0] ?? null;

  useEffect(() => {
    setPhotoIndex(0);
  }, [activeId]);

  // Restrained GSAP category reveal transition respecting prefers-reduced-motion
  useEffect(() => {
    const el = panelRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.35, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform' },
      );
    }, panelRef);
    return () => ctx.revert();
  }, [activeId, photoIndex]);

  if (!activeCategory) {
    return null;
  }

  const activePhoto = activeCategory.photos[photoIndex] ?? activeCategory.photos[0];
  const imgFailed = activePhoto ? Boolean(failedSrcs[activePhoto.src]) : true;

  return (
    <section
      aria-labelledby="product-inspection-heading"
      data-testid="product-inspection-section"
      className="w-full border-t border-[#E6DCD1] pt-14 sm:pt-16 mt-14 sm:mt-16"
    >
      {/* Editorial Section Intro */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-xl space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C49A55]">
            JEWELRY INSPECTION
          </p>
          <h2
            id="product-inspection-heading"
            className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.01em] text-[#292019]"
          >
            Closer to Every Detail.
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#78695D]">
            Examine the natural crystal surface, fastening mechanism, metalwork, and proportion of{' '}
            {product.name} before adding it to your collection.
          </p>
        </div>

        {/* Selectable Inspection Category Controls */}
        <div
          role="tablist"
          aria-label="Product inspection categories"
          className="flex flex-wrap lg:flex-nowrap gap-2 shrink-0"
        >
          {categories.map((cat) => {
            const selected = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                id={`inspection-tab-${cat.id}`}
                aria-selected={selected}
                aria-controls={`inspection-panel-${cat.id}`}
                onClick={() => setActiveId(cat.id)}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
                  selected
                    ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
                    : 'bg-[#FBF8F4] text-[#292019] border-[#E6DCD1] hover:border-[#C49A55]'
                }`}
              >
                {cat.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Inspection Stage */}
      <div
        ref={panelRef}
        role="tabpanel"
        id={`inspection-panel-${activeCategory.id}`}
        aria-labelledby={`inspection-tab-${activeCategory.id}`}
        className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        {/* Left: Genuine Macro / Profile / Worn Photograph */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] w-full overflow-hidden border border-[#E6DCD1] bg-[#F5EEE6]">
            {imgFailed || !activePhoto ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <p className="font-serif text-lg text-[#292019]">{activeCategory.title}</p>
                <p className="mt-1 text-xs text-[#78695D]">{product.name}</p>
              </div>
            ) : (
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [activePhoto.src]: true }))
                }
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {activePhoto && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#78695D]">{activePhoto.caption}</p>

              {activeCategory.photos.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  {activeCategory.photos.map((photo, idx) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setPhotoIndex(idx)}
                      aria-label={`View photograph ${idx + 1} of ${activeCategory.tabLabel}`}
                      aria-pressed={idx === photoIndex}
                      className={`min-h-[34px] px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
                        idx === photoIndex
                          ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
                          : 'bg-[#FBF8F4] text-[#78695D] border-[#E6DCD1] hover:text-[#292019]'
                      }`}
                    >
                      View {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Structured Category Details */}
        <div className="lg:col-span-5">
          {activeCategory.id === 'clarity' && <CrystalClarity category={activeCategory} />}
          {activeCategory.id === 'closure' && <ClosureInspection category={activeCategory} />}
          {activeCategory.id === 'craftsmanship' && (
            <CraftsmanshipDetails category={activeCategory} />
          )}
          {activeCategory.id === 'worn' && <WornAppearance category={activeCategory} />}
        </div>
      </div>
    </section>
  );
}
