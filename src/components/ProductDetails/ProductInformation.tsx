import type { ProductReview } from '../../data/products';
import { useSmoothScroll } from '../Motion/AnimationProvider';

interface ProductInformationProps {
  category: string;
  crystalType: string;
  name: string;
  description: string;
  reviews: readonly ProductReview[];
}

export function ProductInformation({
  category,
  crystalType,
  name,
  description,
  reviews,
}: ProductInformationProps) {
  const { scrollToElement } = useSmoothScroll();
  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] text-[#78695D]">
        <span>{category.toUpperCase()}</span>
        <span aria-hidden="true">·</span>
        <span className="tracking-[0.06em]">{crystalType}</span>
      </div>

      <h1 className="font-serif text-3xl sm:text-[2.25rem] leading-[1.15] font-normal tracking-[-0.015em] text-[#292019]">
        {name}
      </h1>

      {averageRating && (
        <a
          href="#product-reviews"
          onClick={(event) => {
            event.preventDefault();
            scrollToElement('product-reviews');
          }}
          className="inline-flex items-center gap-2 text-xs text-[#78695D] hover:text-[#292019] transition-colors"
        >
          <span className="font-medium tabular-nums text-[#292019]">{averageRating} / 5</span>
          <span aria-hidden="true">·</span>
          <span>
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        </a>
      )}

      <p className="text-sm sm:text-[15px] leading-[1.7] text-[#78695D] pt-1">
        {description}
      </p>
    </div>
  );
}
