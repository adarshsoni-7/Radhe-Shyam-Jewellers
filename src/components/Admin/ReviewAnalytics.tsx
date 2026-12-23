import { Star } from 'lucide-react';
import type { ReviewAnalyticsSummary } from '../../services/reviewValidation';

interface ReviewAnalyticsProps {
  analytics: ReviewAnalyticsSummary;
}

export function ReviewAnalytics({ analytics }: ReviewAnalyticsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Total Reviews</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#26231F]">
            {analytics.totalReviews}
          </p>
        </div>
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Published</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#5E7460]">
            {analytics.publishedCount}
          </p>
        </div>
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Pending Queue</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#B99A68]">
            {analytics.pendingCount}
          </p>
        </div>
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Flagged</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#8C3B2B]">
            {analytics.flaggedCount}
          </p>
        </div>
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Avg Rating</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#26231F] inline-flex items-center gap-1">
            {analytics.publishedCount > 0 ? analytics.averagePublishedRating.toFixed(1) : '—'}
            <Star size={14} strokeWidth={1.6} fill="#B99A68" className="text-[#B99A68]" aria-hidden="true" />
          </p>
        </div>
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/45 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#81786E]">Last 30 Days</p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums text-[#26231F]">
            {analytics.recent30DaysCount}
          </p>
        </div>
      </div>

      {/* Compact Distribution Strip */}
      {analytics.publishedCount > 0 && (
        <div className="border border-[#E9E2D8] bg-[#FAF8F3] p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#81786E]">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#26231F]">
            Published Breakdown:
          </span>
          {analytics.distribution.map((row) => (
            <span key={row.stars} className="tabular-nums">
              {row.stars}★: <strong className="text-[#26231F]">{row.count}</strong> ({row.percentage}%)
            </span>
          ))}
          <span className="tabular-nums">
            Featured on Home: <strong className="text-[#26231F]">{analytics.featuredCount}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
