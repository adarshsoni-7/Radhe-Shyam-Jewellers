import { Camera, CheckCircle2 } from 'lucide-react';
import type { ReviewFilterState, ReviewSortOption } from '../../services/reviewValidation';

interface ReviewFiltersProps {
  filters: ReviewFilterState;
  sortBy: ReviewSortOption;
  totalFiltered: number;
  withPhotosCount: number;
  verifiedCount: number;
  onChangeFilters: (next: ReviewFilterState) => void;
  onChangeSort: (next: ReviewSortOption) => void;
}

export function ReviewFilters({
  filters,
  sortBy,
  totalFiltered,
  withPhotosCount,
  verifiedCount,
  onChangeFilters,
  onChangeSort,
}: ReviewFiltersProps) {
  const starOptions: Array<null | 5 | 4 | 3 | 2 | 1> = [null, 5, 4, 3, 2, 1];

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-4 border-y border-[#E6DCD1]">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {starOptions.map((star) => {
          const active = filters.rating === star;
          return (
            <button
              key={star === null ? 'all' : star}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeFilters({ ...filters, rating: star })}
              className={`min-h-[36px] px-3 text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
                active
                  ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
                  : 'bg-[#FBF8F4] text-[#292019] border-[#E6DCD1] hover:border-[#C49A55]'
              }`}
            >
              {star === null ? 'All Stars' : `${star} ★`}
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={filters.withPhotosOnly}
          onClick={() =>
            onChangeFilters({ ...filters, withPhotosOnly: !filters.withPhotosOnly })
          }
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
            filters.withPhotosOnly
              ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
              : 'bg-[#FBF8F4] text-[#292019] border-[#E6DCD1] hover:border-[#C49A55]'
          }`}
        >
          <Camera size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>With Photos ({withPhotosCount})</span>
        </button>

        <button
          type="button"
          aria-pressed={filters.verifiedOnly}
          onClick={() =>
            onChangeFilters({ ...filters, verifiedOnly: !filters.verifiedOnly })
          }
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] ${
            filters.verifiedOnly
              ? 'bg-[#292019] text-[#FBF8F4] border-[#292019]'
              : 'bg-[#FBF8F4] text-[#292019] border-[#E6DCD1] hover:border-[#C49A55]'
          }`}
        >
          <CheckCircle2 size={13} strokeWidth={1.6} aria-hidden="true" />
          <span>Verified Purchases ({verifiedCount})</span>
        </button>
      </div>

      {/* Count & Sort Selector */}
      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <span className="text-xs text-[#78695D] tabular-nums">
          {totalFiltered} {totalFiltered === 1 ? 'review' : 'reviews'}
        </span>

        <label className="inline-flex items-center gap-2 text-xs text-[#78695D]">
          <span>Sort by</span>
          <select
            aria-label="Sort customer reviews"
            value={sortBy}
            onChange={(event) => onChangeSort(event.target.value as ReviewSortOption)}
            className="min-h-[36px] bg-[#FBF8F4] border border-[#E6DCD1] px-2.5 text-xs font-medium text-[#292019] focus:border-[#C49A55] focus:outline-none"
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </label>
      </div>
    </div>
  );
}
