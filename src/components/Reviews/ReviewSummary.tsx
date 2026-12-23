import { CheckCircle2, Star } from 'lucide-react';
import type { ReviewSummaryStats } from '../../services/reviewValidation';
import { RatingDistribution } from './RatingDistribution';

interface ReviewSummaryProps {
  summary: ReviewSummaryStats;
  activeStarFilter: 1 | 2 | 3 | 4 | 5 | null;
  onSelectStar: (stars: 1 | 2 | 3 | 4 | 5 | null) => void;
  onOpenWriteForm: () => void;
  canWrite: boolean;
  writeLabel: string;
}

export function ReviewSummary({
  summary,
  activeStarFilter,
  onSelectStar,
  onOpenWriteForm,
  canWrite,
  writeLabel,
}: ReviewSummaryProps) {
  const roundedStars = Math.round(summary.averageRating);

  return (
    <div className="border border-[#E6DCD1] bg-[#FBF8F4] p-6 sm:p-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Aggregate Score */}
        <div className="lg:col-span-4 space-y-3 lg:border-r lg:border-[#E6DCD1] lg:pr-8">
          {summary.totalReviews > 0 ? (
            <>
              <div className="flex items-baseline gap-3">
                <span
                  data-testid="review-average-score"
                  className="font-serif text-5xl font-normal tabular-nums text-[#292019]"
                >
                  {summary.averageRating.toFixed(1)}
                </span>
                <span className="text-sm text-[#78695D]">out of 5</span>
              </div>

              <div
                className="flex items-center gap-1 text-[#C49A55]"
                aria-label={`Average rating ${summary.averageRating.toFixed(1)} out of 5 stars`}
              >
                {([1, 2, 3, 4, 5] as const).map((star) => (
                  <Star
                    key={star}
                    size={16}
                    strokeWidth={1.6}
                    fill={star <= roundedStars ? '#C49A55' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="text-xs sm:text-sm text-[#78695D]">
                Based on{' '}
                <span className="font-medium text-[#292019] tabular-nums">
                  {summary.totalReviews}
                </span>{' '}
                published {summary.totalReviews === 1 ? 'review' : 'reviews'}
                {summary.verifiedCount > 0 && (
                  <span className="inline-flex items-center gap-1 ml-2 text-[#5E7460]">
                    <CheckCircle2 size={12} strokeWidth={1.8} aria-hidden="true" />
                    {summary.verifiedCount} verified
                  </span>
                )}
              </p>
            </>
          ) : (
            <div className="space-y-2">
              <p className="font-serif text-2xl text-[#292019]">No Reviews Yet</p>
              <p className="text-xs sm:text-sm leading-relaxed text-[#78695D]">
                Be the first customer to share an honest impression of this piece&rsquo;s crystal
                clarity, drape, and finish.
              </p>
            </div>
          )}

          {canWrite && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenWriteForm}
                className="inline-flex items-center justify-center min-h-[42px] px-5 bg-[#292019] text-[#FBF8F4] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3A352F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
              >
                {writeLabel}
              </button>
            </div>
          )}
        </div>

        {/* 5-to-1 Star Distribution */}
        <div className="lg:col-span-5">
          <RatingDistribution
            distribution={summary.distribution}
            activeStarFilter={activeStarFilter}
            onSelectStar={onSelectStar}
          />
        </div>

        {/* Authenticity Guarantee Column */}
        <div className="lg:col-span-3 lg:border-l lg:border-[#E6DCD1] lg:pl-6 space-y-2.5 text-xs text-[#78695D]">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#292019]">
            Authentic Ledger
          </p>
          <p className="leading-relaxed">
            Every review is stored in our live database. The{' '}
            <span className="font-medium text-[#292019]">Verified Purchase</span> mark is granted
            exclusively when matched to a delivered order.
          </p>
        </div>
      </div>

      {/* Detailed Category Averages (only shown when real ratings exist; never displays 0 for missing categories) */}
      {summary.categoryAverages.length > 0 && (
        <div className="pt-6 border-t border-[#E6DCD1]">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#78695D] mb-4">
            Detailed Craftsmanship Ratings
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {summary.categoryAverages.map((cat) => (
              <div key={cat.key} className="bg-[#F5EEE6]/50 border border-[#E6DCD1] p-3.5 space-y-1.5">
                <p className="text-xs font-medium text-[#292019] leading-snug">{cat.label}</p>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-serif text-xl tabular-nums text-[#292019]">
                    {cat.average.toFixed(1)}
                  </span>
                  <span className="text-[11px] tabular-nums text-[#78695D]">
                    {cat.count} {cat.count === 1 ? 'rating' : 'ratings'}
                  </span>
                </div>
                <div className="h-1.5 bg-[#E6DCD1] overflow-hidden">
                  <div
                    className="h-full bg-[#C49A55]"
                    style={{ width: `${(cat.average / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
