import { Star } from 'lucide-react';
import type { RatingDistributionRow } from '../../services/reviewValidation';

interface RatingDistributionProps {
  distribution: readonly RatingDistributionRow[];
  activeStarFilter: 1 | 2 | 3 | 4 | 5 | null;
  onSelectStar: (stars: 1 | 2 | 3 | 4 | 5 | null) => void;
}

export function RatingDistribution({
  distribution,
  activeStarFilter,
  onSelectStar,
}: RatingDistributionProps) {
  return (
    <div className="space-y-2.5" aria-label="Rating breakdown">
      {distribution.map((row) => {
        const isActive = activeStarFilter === row.stars;
        return (
          <button
            key={row.stars}
            type="button"
            onClick={() => onSelectStar(isActive ? null : row.stars)}
            aria-pressed={isActive}
            aria-label={`Filter by ${row.stars} star reviews (${row.count})`}
            className={`w-full flex items-center gap-3 text-left py-1 px-1.5 -mx-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
              isActive ? 'bg-[#F5EEE6]' : 'hover:bg-[#F5EEE6]/60'
            }`}
          >
            <span className="inline-flex items-center gap-1 w-11 shrink-0 text-xs font-medium tabular-nums text-[#292019]">
              {row.stars}
              <Star size={11} strokeWidth={1.6} fill="#C49A55" className="text-[#C49A55]" aria-hidden="true" />
            </span>

            <div className="flex-1 h-2 bg-[#E6DCD1] overflow-hidden">
              <div
                className="h-full bg-[#C49A55] transition-all duration-300"
                style={{ width: `${row.percentage}%` }}
              />
            </div>

            <span className="w-16 text-right text-xs tabular-nums text-[#78695D] shrink-0">
              {row.count} ({row.percentage}%)
            </span>
          </button>
        );
      })}
    </div>
  );
}
