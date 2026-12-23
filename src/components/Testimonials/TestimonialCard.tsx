import { CheckCircle2, Star } from 'lucide-react';
import {
  formatReviewDate,
  type ProductReviewRecord,
} from '../../services/reviewValidation';
import { getProductPath } from '../../utils/router';

interface TestimonialCardProps {
  review: ProductReviewRecord;
  onSelectProductSlug?: (slug: string) => void;
}

export function TestimonialCard({
  review,
  onSelectProductSlug,
}: TestimonialCardProps) {
  const excerpt =
    review.body.length > 220 ? `${review.body.slice(0, 217).trimEnd()}...` : review.body;

  return (
    <article className="h-full flex flex-col justify-between border border-[#E6DCD1] bg-[#FBF8F4] p-6 sm:p-7">
      <div className="space-y-4">
        {/* Rating & Verification */}
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5 text-[#C49A55]"
            aria-label={`Rated ${review.overallRating} out of 5 stars`}
          >
            {([1, 2, 3, 4, 5] as const).map((star) => (
              <Star
                key={star}
                size={14}
                strokeWidth={1.6}
                fill={star <= review.overallRating ? '#C49A55' : 'none'}
                aria-hidden="true"
              />
            ))}
          </div>

          {review.verifiedPurchase && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.06em] uppercase text-[#5E7460]">
              <CheckCircle2 size={12} strokeWidth={1.8} aria-hidden="true" />
              Verified Purchase
            </span>
          )}
        </div>

        {/* Review Title & Excerpt */}
        <div className="space-y-2">
          <h3 className="font-serif text-lg leading-snug text-[#292019]">{review.title}</h3>
          <p className="text-sm leading-relaxed text-[#5F574F]">&ldquo;{excerpt}&rdquo;</p>
        </div>

        {/* Optional Customer Photograph Thumbnail */}
        {review.media.length > 0 && (
          <div className="flex items-center gap-2 pt-1">
            {review.media.slice(0, 2).map((item) => (
              <img
                key={item.id}
                src={item.url}
                alt={item.alt}
                loading="lazy"
                className="w-14 h-14 object-cover border border-[#E6DCD1] bg-[#F5EEE6]"
              />
            ))}
          </div>
        )}
      </div>

      {/* Author & Purchased Piece Link */}
      <div className="mt-6 pt-4 border-t border-[#E6DCD1] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#292019] truncate">{review.authorName}</p>
          <p className="text-[11px] text-[#78695D]">
            {formatReviewDate(review.publishedAtIso || review.createdAtIso)}
          </p>
        </div>

        <a
          href={getProductPath(review.productSlug)}
          onClick={(event) => {
            if (!onSelectProductSlug) return;
            event.preventDefault();
            onSelectProductSlug(review.productSlug);
          }}
          className="text-xs font-medium text-[#292019] hover:text-[#C49A55] underline underline-offset-4 decoration-[#E6DCD1] hover:decoration-[#C49A55] transition-colors text-right max-w-[52%] truncate"
        >
          {review.productName}
        </a>
      </div>
    </article>
  );
}
