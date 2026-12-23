import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ProductGalleryImage } from '../../data/products';
import { ProductThumbnail } from './ProductThumbnail';

interface ProductGalleryProps {
  productName: string;
  images: readonly ProductGalleryImage[];
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setFailedIndices({});
  }, [images]);

  const total = images.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const currentImage = images[safeIndex];

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, handleNext, handlePrev]);

  if (!currentImage) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Main Interactive Stage */}
      <div
        role="region"
        aria-label={`${productName} image gallery`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            handleNext();
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            handlePrev();
          }
        }}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EEE6] border border-[#E6DCD1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
      >
        {images.map((img, index) => {
          const isActive = index === safeIndex;
          const isFailed = Boolean(failedIndices[index]);

          return (
            <div
              key={`${img.src}-${index}`}
              aria-hidden={!isActive}
              className={[
                'absolute inset-0 transition-[opacity,transform] duration-300 ease-out',
                isActive
                  ? 'opacity-100 scale-100 z-10'
                  : 'opacity-0 scale-[1.015] z-0 pointer-events-none',
              ].join(' ')}
            >
              {isFailed ? (
                <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-[#F5EEE6]">
                  <span className="font-serif text-lg text-[#292019]">{productName}</span>
                  <span className="mt-1.5 text-xs text-[#78695D]">{img.view}</span>
                </div>
              ) : (
                <img
                  src={img.src}
                  alt={img.alt}
                  width={1200}
                  height={900}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIndices((prev) => ({ ...prev, [index]: true }))
                  }
                  className={[
                    'h-full w-full',
                    img.fit === 'contain'
                      ? 'object-contain p-3 sm:p-5'
                      : 'object-cover object-center',
                  ].join(' ')}
                />
              )}
            </div>
          );
        })}

        {/* Active View Plate */}
        <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 bg-[#FBF8F4]/92 backdrop-blur-[2px] border border-[#E6DCD1] px-3 py-1.5">
          <span
            data-testid="pdp-active-view"
            className="text-[11px] font-medium tracking-[0.14em] text-[#292019]"
          >
            {currentImage.view}
          </span>
        </div>

        {/* Zoom / Fullscreen Lightbox Trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Enlarge ${productName} — ${currentImage.view}`}
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-10 h-10 bg-[#FBF8F4]/92 hover:bg-[#FBF8F4] border border-[#E6DCD1] text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
        >
          <Maximize2 size={16} strokeWidth={1.6} />
        </button>

        {/* Previous / Next Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product photograph"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 bg-[#FBF8F4]/90 hover:bg-[#FBF8F4] border border-[#E6DCD1] text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product photograph"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 bg-[#FBF8F4]/90 hover:bg-[#FBF8F4] border border-[#E6DCD1] text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </>
        )}
      </div>

      {/* Caption Counter + Responsive Thumbnail Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[#78695D]">
          <span>{currentImage.alt}</span>
          <span className="tabular-nums shrink-0 ml-4">
            {safeIndex + 1} / {total}
          </span>
        </div>

        {total > 1 && (
          <div
            aria-label="Product image thumbnails"
            className="flex sm:grid sm:grid-cols-4 gap-3 overflow-x-auto pb-1 sm:pb-0"
          >
            {images.map((image, index) => (
              <ProductThumbnail
                key={`${image.src}-${index}`}
                image={image}
                index={index}
                isSelected={index === safeIndex}
                onSelect={setActiveIndex}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Editorial Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} enlarged view`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#292019]/90 p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl bg-[#FBF8F4] border border-[#E6DCD1] p-3 sm:p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E6DCD1]">
              <p className="text-xs font-medium tracking-[0.14em] text-[#292019]">
                {productName} · {currentImage.view} ({safeIndex + 1} / {total})
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged gallery"
                className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            <div className="relative mt-3 aspect-[4/3] max-h-[72vh] w-full bg-[#F5EEE6] flex items-center justify-center overflow-hidden">
              <img
                src={currentImage.src}
                alt={currentImage.alt}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
              />

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image in lightbox"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 bg-[#FBF8F4]/95 border border-[#E6DCD1] text-[#292019] hover:text-[#C49A55] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <ChevronLeft size={20} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image in lightbox"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 bg-[#FBF8F4]/95 border border-[#E6DCD1] text-[#292019] hover:text-[#C49A55] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <ChevronRight size={20} strokeWidth={1.6} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
