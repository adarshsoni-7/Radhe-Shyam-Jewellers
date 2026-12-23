import { useState } from 'react';
import { X } from 'lucide-react';
import type { ReviewMediaItem } from '../../services/reviewValidation';

interface ReviewMediaGalleryProps {
  media: readonly ReviewMediaItem[];
}

export function ReviewMediaGallery({ media }: ReviewMediaGalleryProps) {
  const [activePhoto, setActivePhoto] = useState<ReviewMediaItem | null>(null);

  if (media.length === 0) return null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 pt-2">
        {media.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActivePhoto(item)}
            aria-label={`Enlarge ${item.alt}`}
            className="w-20 h-20 overflow-hidden border border-[#E6DCD1] bg-[#F5EEE6] hover:border-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <img
              src={item.url}
              alt={item.alt}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customer photograph preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292019]/80 p-4 sm:p-8"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#FBF8F4] border border-[#E6DCD1] p-3 sm:p-4"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photograph preview"
              className="absolute top-3 right-3 z-10 inline-flex items-center justify-center w-9 h-9 bg-[#FBF8F4] border border-[#E6DCD1] text-[#292019] hover:border-[#C49A55] cursor-pointer"
            >
              <X size={16} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              className="w-full max-h-[75vh] object-contain bg-[#F5EEE6]"
            />
            <p className="mt-2.5 text-xs text-[#78695D]">{activePhoto.alt}</p>
          </div>
        </div>
      )}
    </>
  );
}
