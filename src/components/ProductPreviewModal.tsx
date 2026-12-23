import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/catalog';
import { Button } from './Button';

interface ProductPreviewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductPreviewModal({ product, onClose }: ProductPreviewModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#292019]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FBF8F4] border border-[#E6DCD1] p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-4 right-4 inline-flex items-center justify-center w-10 h-10 text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
        >
          <X size={20} strokeWidth={1.6} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="md:col-span-6">
            <div className="aspect-[3/4] w-full bg-[#F5EEE6] border border-[#E6DCD1] p-2">
              <img
                src={product.image}
                alt={product.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="md:col-span-6 flex flex-col">
            <p className="text-xs tracking-[0.12em] text-[#78695D]">
              {product.crystalType}
            </p>

            <h2
              id="product-preview-title"
              className="mt-2 font-serif text-2xl sm:text-3xl font-normal text-[#292019]"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-lg font-medium tabular-nums text-[#292019]">
              {formatPrice(product.price, product.currency)}
            </p>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#78695D]">
              {product.description}
            </p>

            <dl className="mt-6 space-y-2.5 border-t border-[#E6DCD1] pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#78695D]">Silhouette</dt>
                <dd className="text-[#292019] text-right">{product.lengthNote}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#78695D]">Finish</dt>
                <dd className="text-[#292019] text-right">{product.finishNote}</dd>
              </div>
            </dl>

            <p className="mt-6 border border-[#E6DCD1] bg-[#F5EEE6]/70 px-4 py-3 text-xs leading-relaxed text-[#78695D]">
              Collection preview only. Full product detail pages and online ordering will be
              introduced in the next development phase.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <Button variant="primary" size="md" onClick={onClose}>
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
