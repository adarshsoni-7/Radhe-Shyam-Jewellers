import { useEffect, useState } from 'react';
import { CheckCircle2, Star, Trash2 } from 'lucide-react';
import {
  deleteProductReview,
  listModerationHistoryForReview,
  moderateReviewAsAdmin,
  saveSellerResponseAsAdmin,
  type ReviewModerationHistoryEntry,
} from '../../services/reviewService';
import {
  formatReviewDate,
  REVIEW_STATUS_LABELS,
  type ProductReviewRecord,
  type ReviewStatus,
} from '../../services/reviewValidation';
import { ReviewMediaGallery } from '../Reviews/ReviewMediaGallery';

interface ReviewModerationProps {
  review: ProductReviewRecord;
  actor: { uid: string; email: string; displayName: string };
  onUpdated: (message: string) => Promise<void>;
}

const MODERATION_STATUSES: readonly ReviewStatus[] = [
  'published',
  'pending',
  'flagged',
  'rejected',
];

export function ReviewModeration({
  review,
  actor,
  onUpdated,
}: ReviewModerationProps) {
  const [nextStatus, setNextStatus] = useState<ReviewStatus>(review.reviewStatus);
  const [featuredOnHome, setFeaturedOnHome] = useState(review.featuredOnHome);
  const [moderationReason, setModerationReason] = useState(review.moderationReason ?? '');
  const [brandResponse, setBrandResponse] = useState(
    review.sellerResponse?.responseText ?? '',
  );
  const [history, setHistory] = useState<ReviewModerationHistoryEntry[]>([]);
  const [savingMod, setSavingMod] = useState(false);
  const [savingResponse, setSavingResponse] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setNextStatus(review.reviewStatus);
    setFeaturedOnHome(review.featuredOnHome);
    setModerationReason(review.moderationReason ?? '');
    setBrandResponse(review.sellerResponse?.responseText ?? '');
    setConfirmDelete(false);
    setLocalError(null);

    let active = true;
    void listModerationHistoryForReview(review.id)
      .then((entries) => {
        if (active) setHistory(entries);
      })
      .catch(() => {
        if (active) setHistory([]);
      });
    return () => {
      active = false;
    };
  }, [review]);

  const handleSaveModeration = async () => {
    if (nextStatus === 'rejected' && moderationReason.trim().length < 4) {
      setLocalError('Please provide a brief moderation reason when rejecting a review.');
      return;
    }
    setLocalError(null);
    setSavingMod(true);
    try {
      await moderateReviewAsAdmin({
        review,
        nextStatus,
        featuredOnHome,
        moderationReason: moderationReason.trim() || `Marked as ${REVIEW_STATUS_LABELS[nextStatus]}`,
        actor: { uid: actor.uid, email: actor.email },
      });
      await onUpdated(
        `Review for ${review.productName} updated to ${REVIEW_STATUS_LABELS[nextStatus]}.`,
      );
    } catch {
      setLocalError('Could not save moderation decision right now.');
    } finally {
      setSavingMod(false);
    }
  };

  const handleSaveBrandResponse = async () => {
    setLocalError(null);
    setSavingResponse(true);
    try {
      await saveSellerResponseAsAdmin({
        review,
        responseText: brandResponse,
        actor,
      });
      await onUpdated(
        brandResponse.trim()
          ? `Saved official "Response from the Brand" on ${review.authorName}'s review.`
          : `Removed brand response from ${review.authorName}'s review.`,
      );
    } catch {
      setLocalError('Could not save official brand response right now.');
    } finally {
      setSavingResponse(false);
    }
  };

  const handleDeleteReview = async () => {
    setLocalError(null);
    setDeleting(true);
    try {
      await deleteProductReview(review.id);
      await onUpdated(`Deleted review by ${review.authorName}.`);
    } catch {
      setLocalError('Could not delete this review right now.');
      setDeleting(false);
    }
  };

  return (
    <div className="border border-[#B99A68]/60 bg-[#FAF8F3] p-5 sm:p-6 space-y-6">
      {/* Header & Integrity Notice */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E9E2D8] pb-4">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#B99A68]">
            {review.productName}
          </p>
          <h3 className="font-serif text-xl text-[#26231F]">{review.title}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#81786E]">
            <span className="font-medium text-[#26231F]">{review.authorName}</span>
            <span className="inline-flex items-center gap-0.5 text-[#B99A68]">
              {review.overallRating}
              <Star size={11} strokeWidth={1.6} fill="#B99A68" aria-hidden="true" />
            </span>
            {review.verifiedPurchase && (
              <span className="inline-flex items-center gap-1 text-[#5E7460]">
                <CheckCircle2 size={12} strokeWidth={1.8} aria-hidden="true" />
                Verified Purchase
              </span>
            )}
            <span>Helpful: {review.helpfulCount}</span>
            <span>Reports: {review.reportCount}</span>
            <span>{formatReviewDate(review.createdAtIso)}</span>
          </div>
        </div>

        <span className="text-[11px] font-medium uppercase tracking-[0.12em] px-2.5 py-1 border border-[#E9E2D8] bg-[#F1EAE0] text-[#26231F]">
          {REVIEW_STATUS_LABELS[review.reviewStatus]}
        </span>
      </div>

      {/* Original Customer Content (Read-Only Integrity) */}
      <div className="space-y-3">
        <p className="text-sm leading-relaxed text-[#26231F] whitespace-pre-line">
          {review.body}
        </p>
        <ReviewMediaGallery media={review.media} />
      </div>

      {/* Moderation Decision Controls */}
      <div className="border-t border-[#E9E2D8] pt-5 space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#26231F]">
          Moderation &amp; Homepage Feature
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-xs text-[#81786E] space-y-1.5">
            <span>Review Status</span>
            <select
              aria-label="Review moderation status"
              value={nextStatus}
              onChange={(event) => setNextStatus(event.target.value as ReviewStatus)}
              className="w-full min-h-[40px] bg-[#FAF8F3] border border-[#E9E2D8] px-3 text-xs text-[#26231F] focus:border-[#B99A68] focus:outline-none"
            >
              {MODERATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {REVIEW_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2.5 self-end min-h-[40px] px-3 border border-[#E9E2D8] bg-[#F1EAE0]/40 text-xs text-[#26231F] cursor-pointer">
            <input
              type="checkbox"
              checked={featuredOnHome}
              disabled={nextStatus !== 'published'}
              onChange={(event) => setFeaturedOnHome(event.target.checked)}
              className="accent-[#26231F]"
            />
            <span>Feature in Homepage Customer Stories</span>
          </label>
        </div>

        <label className="block text-xs text-[#81786E] space-y-1.5">
          <span>Moderation Note / Reason (logged to audit history)</span>
          <input
            type="text"
            value={moderationReason}
            onChange={(event) => setModerationReason(event.target.value)}
            maxLength={300}
            placeholder="e.g., Approved authentic customer impression / Rejected for spam"
            className="w-full min-h-[40px] bg-[#FAF8F3] border border-[#E9E2D8] px-3 text-xs text-[#26231F] focus:border-[#B99A68] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={savingMod}
            onClick={() => {
              void handleSaveModeration();
            }}
            className="min-h-[40px] px-5 bg-[#26231F] text-[#FAF8F3] text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#3A352F] disabled:opacity-50 cursor-pointer"
          >
            {savingMod ? 'Saving Decision...' : 'Save Moderation Decision'}
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 border border-[#E9E2D8] text-xs text-[#8C3B2B] hover:border-[#8C3B2B] cursor-pointer"
            >
              <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
              <span>Delete Review</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  void handleDeleteReview();
                }}
                className="min-h-[38px] px-3.5 bg-[#8C3B2B] text-[#FAF8F3] text-xs font-medium cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Permanent Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[38px] px-3 border border-[#E9E2D8] text-xs text-[#81786E] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Official Brand Response Editor */}
      <div className="border-t border-[#E9E2D8] pt-5 space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#26231F]">
          Official &ldquo;Response from the Brand&rdquo;
        </p>
        <textarea
          rows={3}
          value={brandResponse}
          onChange={(event) => setBrandResponse(event.target.value)}
          maxLength={1000}
          placeholder="Write a warm, helpful official reply from Shree Radheshyam Atelier (leave blank and save to remove)..."
          className="w-full bg-[#FAF8F3] border border-[#E9E2D8] p-3 text-xs sm:text-sm text-[#26231F] placeholder:text-[#81786E] focus:border-[#B99A68] focus:outline-none"
        />
        <button
          type="button"
          disabled={savingResponse}
          onClick={() => {
            void handleSaveBrandResponse();
          }}
          className="min-h-[40px] px-5 border border-[#26231F] bg-[#FAF8F3] text-xs font-medium uppercase tracking-[0.12em] text-[#26231F] hover:bg-[#26231F] hover:text-[#FAF8F3] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {savingResponse ? 'Saving Response...' : 'Save Brand Response'}
        </button>
      </div>

      {localError && (
        <p role="alert" className="text-xs text-[#8C3B2B]">
          {localError}
        </p>
      )}

      {/* Moderation History */}
      {history.length > 0 && (
        <div className="border-t border-[#E9E2D8] pt-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#81786E]">
            Moderation Audit Trail
          </p>
          <ul className="space-y-1.5 text-xs text-[#81786E]">
            {history.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="text-[#26231F]">{entry.fromStatus}</strong> →{' '}
                  <strong className="text-[#26231F]">{entry.toStatus}</strong>: {entry.reason}
                </span>
                <span>
                  {entry.moderatorEmail} · {formatReviewDate(entry.createdAtIso)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
