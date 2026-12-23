import { useState } from 'react';
import type { ProductGalleryImage } from '../../data/products';

interface ProductThumbnailProps {
  image: ProductGalleryImage;
  index: number;
  isSelected: boolean;
  onSelect: (index: number) => void;
}

export function ProductThumbnail({
  image,
  index,
  isSelected,
  onSelect,
}: ProductThumbnailProps) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      aria-label={`View image ${index + 1}: ${image.view}`}
      aria-pressed={isSelected}
      className={[
        'group shrink-0 w-20 sm:w-full overflow-hidden border text-left transition-colors duration-200 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]',
        isSelected
          ? 'border-[#C49A55] ring-1 ring-[#C49A55]/45'
          : 'border-[#E6DCD1] hover:border-[#C49A55]/60',
      ].join(' ')}
    >
      <div className="aspect-[4/3] w-full bg-[#F5EEE6] overflow-hidden">
        {failed ? (
          <div className="h-full w-full flex items-center justify-center p-2 text-[10px] text-center text-[#78695D]">
            {image.view}
          </div>
        ) : (
          <img
            src={image.src}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={[
              'h-full w-full transition-opacity duration-200',
              image.fit === 'contain' ? 'object-contain p-1' : 'object-cover object-center',
              isSelected ? 'opacity-100' : 'opacity-75 group-hover:opacity-100',
            ].join(' ')}
          />
        )}
      </div>
      <div className="bg-[#FBF8F4] px-2 py-1.5 border-t border-[#E6DCD1]/70">
        <span
          className={[
            'block text-[10px] sm:text-[11px] font-medium tracking-[0.04em] truncate',
            isSelected ? 'text-[#292019]' : 'text-[#78695D]',
          ].join(' ')}
        >
          {image.view}
        </span>
      </div>
    </button>
  );
}
