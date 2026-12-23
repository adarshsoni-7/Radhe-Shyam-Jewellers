import { useState } from 'react';
import type { Product } from '../../data/products';
import { useAuth } from '../../hooks/useAuth';
import { useProductReviews } from '../../hooks/useProductReviews';
import type { ProductReviewRecord } from '../../services/reviewValidation';
import { ReviewCard } from './ReviewCard';
import { ReviewFilters } from './ReviewFilters';
import { ReviewSubmissionForm } from './ReviewSubmissionForm';
import { ReviewSummary } from './ReviewSummary';

interface ProductReviewsSectionProps {
  product: Product;
}

export function ProductReviewsSection({ product }: ProductReviewsSectionProps) {
  const { user } = useAuth();
  const {
    publishedReviews,
    filteredReviews,
    visibleReviews,
    summary,
    applicableCategories,
    eligibility,
    votedIds,
    reportedIds,
    loading,
    error,
    filters,
    setFilters,
    sortBy,
    setSortBy,
    hasMore,
    loadMore,
    submitReview,
    updateReview,
    deleteReview,
    voteHelpful,
    reportReview,
  } = useProductReviews(product);

  const [showForm, setShowForm] = useState(false);
  const [editingReview, setEditingReview] = useState<ProductReviewRecord | null>(null);

  const existingOwnReview = eligibility.existingReview;
  const ownReviewIsUnpublished =
    existingOwnReview && existingOwnReview.reviewStatus !== 'published';

  const handleOpenWriteForm = () => {
    if (existingOwnReview) {
      setEditingReview(existingOwnReview);
    } else {
      setEditingReview(null);
    }
    setShowForm(true);
  };

  const handleEditOwn = (review: ProductReviewRecord) => {
    setEditingReview(review);
    setShowForm(true);
  };

  return (
    <section
      id="customer-reviews"
      aria-labelledby="product-reviews-section-heading"
      data-testid="product-reviews-section"
      className="scroll-mt-24 border-t border-[#E6DCD1] pt-14 sm:pt-16 mt-14 sm:mt-16 space-y-8"
    >
      {/* Editorial Section Introduction */}
      <div className="max-w-2xl space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C49A55]">
          CUSTOMER REVIEWS
        </p>
        <h2
          id="product-reviews-section-heading"
          className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.01em] text-[#292019]"
        >
          Real Experiences. Honest Opinions.
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#78695D]">
          Verified impressions from customers who have worn and inspected the {product.name}.
        </p>
      </div>

      {/* Summary & Distribution */}
      <ReviewSummary
        summary={summary}
        activeStarFilter={filters.rating}
        onSelectStar={(stars) => setFilters({ ...filters, rating: stars })}
        onOpenWriteForm={handleOpenWriteForm}
        canWrite={!showForm}
        writeLabel={existingOwnReview ? 'Edit Your Review' : 'Write a Review'}
      />

      {/* Submission / Edit Form */}
      {showForm && (
        <ReviewSubmissionForm
          product={product}
          applicableCategories={applicableCategories}
          eligibility={eligibility}
          editingReview={editingReview}
          onCancel={() => {
            setShowForm(false);
            setEditingReview(null);
          }}
          onSubmitNew={submitReview}
          onSubmitEdit={updateReview}
        />
      )}

      {/* User's Own Pending / Flagged Review Notice */}
      {ownReviewIsUnpublished && existingOwnReview && !showForm && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#C49A55]">
            Your Submitted Review
          </p>
          <ReviewCard
            review={existingOwnReview}
            isOwnReview
            hasVotedHelpful={false}
            hasReported={false}
            onVoteHelpful={voteHelpful}
            onReportReview={reportReview}
            onEditOwn={handleEditOwn}
            onDeleteOwn={deleteReview}
          />
        </div>
      )}

      {/* Filters & Sorting */}
      {publishedReviews.length > 0 && (
        <ReviewFilters
          filters={filters}
          sortBy={sortBy}
          totalFiltered={filteredReviews.length}
          withPhotosCount={summary.withPhotosCount}
          verifiedCount={summary.verifiedCount}
          onChangeFilters={setFilters}
          onChangeSort={setSortBy}
        />
      )}

      {/* Reviews List / Loading / Error / Empty State */}
      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="h-44 border border-[#E6DCD1] bg-[#FBF8F4] p-6 animate-pulse space-y-3"
            >
              <div className="h-3 w-32 bg-[#E6DCD1]" />
              <div className="h-5 w-1/2 bg-[#E6DCD1]" />
              <div className="h-12 w-full bg-[#F5EEE6]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="border border-[#E6DCD1] bg-[#FBF8F4] p-6 text-sm text-[#8C3B2B]">
          {error}
        </div>
      ) : visibleReviews.length > 0 ? (
        <div className="space-y-5">
          {visibleReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isOwnReview={Boolean(user && user.uid === review.userId)}
              hasVotedHelpful={votedIds.has(review.id)}
              hasReported={reportedIds.has(review.id)}
              onVoteHelpful={voteHelpful}
              onReportReview={reportReview}
              onEditOwn={handleEditOwn}
              onDeleteOwn={deleteReview}
            />
          ))}

          {hasMore && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                className="min-h-[42px] px-6 border border-[#292019] bg-[#FBF8F4] text-xs font-medium uppercase tracking-[0.14em] text-[#292019] hover:bg-[#292019] hover:text-[#FBF8F4] transition-colors cursor-pointer"
              >
                Load More Reviews ({filteredReviews.length - visibleReviews.length} remaining)
              </button>
            </div>
          )}
        </div>
      ) : publishedReviews.length > 0 ? (
        <div className="border border-[#E6DCD1] bg-[#F5EEE6]/40 p-8 text-center space-y-3">
          <p className="font-serif text-xl text-[#292019]">
            No reviews match the selected filters.
          </p>
          <button
            type="button"
            onClick={() =>
              setFilters({ rating: null, withPhotosOnly: false, verifiedOnly: false })
            }
            className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019] underline underline-offset-4 decoration-[#C49A55] cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="border border-[#E6DCD1] bg-[#F5EEE6]/35 p-8 text-center space-y-2.5">
          <p className="font-serif text-xl text-[#292019]">
            This piece awaits its first customer review.
          </p>
          <p className="text-xs sm:text-sm text-[#78695D] max-w-lg mx-auto">
            We never populate pages with synthetic reviews. Once customers receive and review the{' '}
            {product.name}, their authentic ratings and photographs will appear here.
          </p>
        </div>
      )}
    </section>
  );
}
