import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, Search, Star } from 'lucide-react';
import { FEATURED_PRODUCTS } from '../../data/products';
import { listAllReviewsForAdmin } from '../../services/reviewService';
import {
  computeAdminReviewAnalytics,
  formatReviewDate,
  REVIEW_STATUS_LABELS,
  type ProductReviewRecord,
  type ReviewStatus,
} from '../../services/reviewValidation';
import { ReviewAnalytics } from './ReviewAnalytics';
import { ReviewModeration } from './ReviewModeration';

interface ReviewManagementProps {
  actor: { uid: string; email: string; displayName: string };
}

export function ReviewManagement({ actor }: ReviewManagementProps) {
  const [reviews, setReviews] = useState<ProductReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listAllReviewsForAdmin(100);
      setReviews(list);
      setSelectedReviewId((prev) =>
        prev && list.some((r) => r.id === prev) ? prev : (list[0]?.id ?? null),
      );
    } catch (error) {
      console.error('Failed to load admin reviews:', error);
      setStatusMessage('Unable to load customer reviews. Please verify your admin permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const analytics = useMemo(() => computeAdminReviewAnalytics(reviews), [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((review) => {
      if (productFilter !== 'all' && review.productId !== productFilter) return false;
      if (statusFilter !== 'all' && review.reviewStatus !== statusFilter) return false;
      if (ratingFilter !== 'all' && review.overallRating !== Number(ratingFilter)) return false;
      if (q) {
        const hay = `${review.authorName} ${review.title} ${review.body} ${review.productName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reviews, productFilter, statusFilter, ratingFilter, searchQuery]);

  const selectedReview =
    filteredReviews.find((r) => r.id === selectedReviewId) ??
    filteredReviews[0] ??
    null;

  return (
    <div className="space-y-6" data-testid="admin-review-management">
      <ReviewAnalytics analytics={analytics} />

      {statusMessage && (
        <div
          role="status"
          className="bg-[#F1EAE0] border border-[#B99A68] px-4 py-3 text-xs sm:text-sm text-[#26231F]"
        >
          {statusMessage}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 border border-[#E9E2D8] bg-[#FAF8F3] p-4">
        <div className="md:col-span-4 relative">
          <Search
            size={14}
            strokeWidth={1.6}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#81786E]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search reviews by author, headline, or text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search author, headline, content..."
            className="w-full min-h-[40px] pl-9 pr-3 bg-[#FAF8F3] border border-[#E9E2D8] text-xs text-[#26231F] placeholder:text-[#81786E] focus:border-[#B99A68] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter reviews by product"
          value={productFilter}
          onChange={(event) => setProductFilter(event.target.value)}
          className="md:col-span-3 min-h-[40px] bg-[#FAF8F3] border border-[#E9E2D8] px-3 text-xs text-[#26231F] focus:border-[#B99A68] focus:outline-none"
        >
          <option value="all">All Pieces</option>
          {FEATURED_PRODUCTS.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter reviews by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as ReviewStatus | 'all')}
          className="md:col-span-2 min-h-[40px] bg-[#FAF8F3] border border-[#E9E2D8] px-3 text-xs text-[#26231F] focus:border-[#B99A68] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="pending">Pending</option>
          <option value="flagged">Flagged</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          aria-label="Filter reviews by star rating"
          value={ratingFilter}
          onChange={(event) => setRatingFilter(event.target.value)}
          className="md:col-span-2 min-h-[40px] bg-[#FAF8F3] border border-[#E9E2D8] px-3 text-xs text-[#26231F] focus:border-[#B99A68] focus:outline-none"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>

        <button
          type="button"
          onClick={() => {
            void loadReviews();
          }}
          disabled={loading}
          aria-label="Refresh reviews"
          className="md:col-span-1 inline-flex items-center justify-center min-h-[40px] border border-[#E9E2D8] bg-[#FAF8F3] text-[#26231F] hover:border-[#B99A68] cursor-pointer"
        >
          <RefreshCw size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {/* Main Split View: Review List + Moderation Detail Panel */}
      {loading ? (
        <div className="border border-[#E9E2D8] bg-[#FAF8F3] p-8 text-center text-sm text-[#81786E]">
          Loading customer reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="border border-[#E9E2D8] bg-[#F1EAE0]/40 p-10 text-center space-y-2">
          <p className="font-serif text-xl text-[#26231F]">
            {reviews.length === 0
              ? 'No customer reviews have been submitted yet.'
              : 'No reviews match the current filter criteria.'}
          </p>
          <p className="text-xs text-[#81786E]">
            Submitted customer reviews will appear here automatically for moderation, homepage
            featuring, and official brand responses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Review Queue List */}
          <div className="lg:col-span-5 border border-[#E9E2D8] divide-y divide-[#E9E2D8] max-h-[680px] overflow-y-auto">
            {filteredReviews.map((review) => {
              const selected = selectedReview?.id === review.id;
              return (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => setSelectedReviewId(review.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                    selected ? 'bg-[#F1EAE0]' : 'bg-[#FAF8F3] hover:bg-[#F1EAE0]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#B99A68] truncate">
                      {review.productName}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 border border-[#E9E2D8] bg-[#FAF8F3] text-[#26231F] shrink-0">
                      {REVIEW_STATUS_LABELS[review.reviewStatus]}
                    </span>
                  </div>

                  <p className="font-serif text-base text-[#26231F] truncate">{review.title}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#81786E]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-0.5 text-[#B99A68] font-medium">
                        {review.overallRating}
                        <Star size={10} fill="#B99A68" aria-hidden="true" />
                      </span>
                      <span>{review.authorName}</span>
                      {review.verifiedPurchase && (
                        <CheckCircle2 size={11} className="text-[#5E7460]" aria-hidden="true" />
                      )}
                    </span>
                    <span>{formatReviewDate(review.createdAtIso)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Moderation Detail */}
          <div className="lg:col-span-7">
            {selectedReview && (
              <ReviewModeration
                review={selectedReview}
                actor={actor}
                onUpdated={async (msg) => {
                  setStatusMessage(msg);
                  await loadReviews();
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
