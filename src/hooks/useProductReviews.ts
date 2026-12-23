import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Product } from '../data/products';
import { useAuth } from './useAuth';
import {
  checkPurchaseEligibility,
  deleteProductReview,
  fetchPublishedReviewsForProduct,
  fetchUserVotedReviewIds,
  reportProductReview,
  submitProductReview,
  updateOwnProductReview,
  voteReviewHelpful,
  type PurchaseEligibilityResult,
} from '../services/reviewService';
import {
  calculateReviewSummary,
  filterAndSortReviews,
  getApplicableReviewCategories,
  type ProductReviewRecord,
  type ReviewFilterState,
  type ReviewFormDraft,
  type ReviewSortOption,
} from '../services/reviewValidation';

const PAGE_SIZE = 6;

export function useProductReviews(product: Product) {
  const { user, profile } = useAuth();
  const [publishedReviews, setPublishedReviews] = useState<ProductReviewRecord[]>([]);
  const [eligibility, setEligibility] = useState<PurchaseEligibilityResult>({
    eligibleDeliveredOrderId: null,
    eligibleVariantLabel: null,
    hasDeliveredOrder: false,
    existingReview: null,
  });
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ReviewFilterState>({
    rating: null,
    withPhotosOnly: false,
    verifiedOnly: false,
  });
  const [sortBy, setSortBy] = useState<ReviewSortOption>('recent');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const applicableCategories = useMemo(
    () => getApplicableReviewCategories(product),
    [product],
  );

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const published = await fetchPublishedReviewsForProduct(product.id);
      setPublishedReviews(published);

      if (user) {
        const [elig, votes] = await Promise.all([
          checkPurchaseEligibility(user.uid, product.id),
          fetchUserVotedReviewIds(
            published.map((r) => r.id),
            user.uid,
          ),
        ]);
        setEligibility(elig);
        setVotedIds(votes);
      } else {
        setEligibility({
          eligibleDeliveredOrderId: null,
          eligibleVariantLabel: null,
          hasDeliveredOrder: false,
          existingReview: null,
        });
        setVotedIds(new Set());
      }
    } catch (err) {
      console.error('Could not load product reviews:', err);
      setError('We could not retrieve customer reviews right now. Please refresh to try again.');
    } finally {
      setLoading(false);
    }
  }, [product.id, user]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setFilters({ rating: null, withPhotosOnly: false, verifiedOnly: false });
    setSortBy('recent');
    void loadReviews();
  }, [loadReviews]);

  const summary = useMemo(
    () => calculateReviewSummary(publishedReviews, applicableCategories),
    [publishedReviews, applicableCategories],
  );

  const filteredReviews = useMemo(
    () => filterAndSortReviews(publishedReviews, filters, sortBy),
    [publishedReviews, filters, sortBy],
  );

  const visibleReviews = useMemo(
    () => filteredReviews.slice(0, visibleCount),
    [filteredReviews, visibleCount],
  );

  const hasMore = visibleCount < filteredReviews.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);

  const handleSubmitReview = useCallback(
    async (draft: ReviewFormDraft): Promise<{ ok: boolean; message: string }> => {
      if (!user) {
        return { ok: false, message: 'Please sign in with Google to share a review.' };
      }

      try {
        const authorName =
          profile?.fullName || user.displayName || user.email?.split('@')[0] || 'Customer';

        const created = await submitProductReview({
          product,
          userId: user.uid,
          userEmail: user.email ?? '',
          authorName,
          orderId: eligibility.eligibleDeliveredOrderId,
          verifiedPurchase: eligibility.hasDeliveredOrder,
          draft: {
            ...draft,
            variantLabel: draft.variantLabel ?? eligibility.eligibleVariantLabel,
          },
        });

        await loadReviews();
        return {
          ok: true,
          message:
            created.reviewStatus === 'published'
              ? 'Thank you for sharing your verified experience. Your review is now live.'
              : 'Thank you for sharing your thoughts. Your review has been submitted for moderation and will appear once approved.',
        };
      } catch (err) {
        console.error('Review submission failed:', err);
        return {
          ok: false,
          message: 'We could not save your review right now. Please try again in a moment.',
        };
      }
    },
    [user, profile, product, eligibility, loadReviews],
  );

  const handleUpdateReview = useCallback(
    async (reviewId: string, draft: ReviewFormDraft): Promise<{ ok: boolean; message: string }> => {
      if (!user) {
        return { ok: false, message: 'Please sign in to edit your review.' };
      }
      try {
        await updateOwnProductReview({ reviewId, draft });
        await loadReviews();
        return { ok: true, message: 'Your review has been updated.' };
      } catch (err) {
        console.error('Review update failed:', err);
        return { ok: false, message: 'Could not update your review right now.' };
      }
    },
    [user, loadReviews],
  );

  const handleDeleteReview = useCallback(
    async (reviewId: string): Promise<{ ok: boolean; message: string }> => {
      if (!user) {
        return { ok: false, message: 'Please sign in to remove your review.' };
      }
      try {
        await deleteProductReview(reviewId);
        await loadReviews();
        return { ok: true, message: 'Your review has been removed.' };
      } catch (err) {
        console.error('Review deletion failed:', err);
        return { ok: false, message: 'Could not delete your review right now.' };
      }
    },
    [user, loadReviews],
  );

  const handleVoteHelpful = useCallback(
    async (reviewId: string): Promise<{ ok: boolean; message: string }> => {
      if (!user) {
        return { ok: false, message: 'Sign in with Google to mark reviews as helpful.' };
      }
      if (votedIds.has(reviewId)) {
        return { ok: false, message: 'You have already marked this review as helpful.' };
      }

      try {
        const res = await voteReviewHelpful(reviewId, user.uid);
        setVotedIds((prev) => new Set(prev).add(reviewId));
        setPublishedReviews((prev) =>
          prev.map((rev) =>
            rev.id === reviewId ? { ...rev, helpfulCount: res.helpfulCount } : rev,
          ),
        );
        return {
          ok: true,
          message: res.alreadyVoted
            ? 'You have already marked this review as helpful.'
            : 'Thank you for your feedback.',
        };
      } catch (err) {
        console.error('Helpful vote failed:', err);
        return { ok: false, message: 'Could not record your vote right now.' };
      }
    },
    [user, votedIds],
  );

  const handleReportReview = useCallback(
    async (reviewId: string, reason: string): Promise<{ ok: boolean; message: string }> => {
      if (!user) {
        return { ok: false, message: 'Sign in with Google to report a review.' };
      }
      try {
        const res = await reportProductReview(reviewId, user.uid, reason);
        setReportedIds((prev) => new Set(prev).add(reviewId));
        return {
          ok: true,
          message: res.alreadyReported
            ? 'You have already reported this review for our team to inspect.'
            : 'Thank you. Our moderation team has been notified to inspect this review.',
        };
      } catch (err) {
        console.error('Report review failed:', err);
        return { ok: false, message: 'Could not submit your report right now.' };
      }
    },
    [user],
  );

  return {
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
    refresh: loadReviews,
    submitReview: handleSubmitReview,
    updateReview: handleUpdateReview,
    deleteReview: handleDeleteReview,
    voteHelpful: handleVoteHelpful,
    reportReview: handleReportReview,
  };
}
