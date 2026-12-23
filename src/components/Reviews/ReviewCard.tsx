import { useState } from 'react';
import {
  CheckCircle2,
  Flag,
  Pencil,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  ALL_REVIEW_CATEGORIES,
  formatReviewDate,
  REVIEW_STATUS_LABELS,
  type ProductReviewRecord,
} from '../../services/reviewValidation';
import { ReviewMediaGallery } from './ReviewMediaGallery';
import { ReviewResponse } from './ReviewResponse';

interface ReviewCardProps {
  review: ProductReviewRecord;
  isOwnReview: boolean;
  hasVotedHelpful: boolean;
  hasReported: boolean;
  onVoteHelpful: (reviewId: string) => Promise<{ ok: boolean; message: string }>;
  onReportReview: (reviewId: string, reason: string) => Promise<{ ok: boolean; message: string }>;
  onEditOwn?: (review: ProductReviewRecord) => void;
  onDeleteOwn?: (reviewId: string) => Promise<{ ok: boolean; message: string }>;
}

export function ReviewCard({
  review,
  isOwnReview,
  hasVotedHelpful,
  hasReported,
  onVoteHelpful,
  onReportReview,
  onEditOwn,
  onDeleteOwn,
}: ReviewCardProps) {
  const [busyAction, setBusyAction] = useState<'vote' | 'report' | 'delete' | null>(null);
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionNote, setActionNote] = useState<string | null>(null);

  const ratedCategories = ALL_REVIEW_CATEGORIES.filter((cat) => {
    const val = review[cat.key];
    return typeof val === 'number' && val >= 1 && val <= 5;
  });

  const handleHelpful = async () => {
    setBusyAction('vote');
    setActionNote(null);
    const res = await onVoteHelpful(review.id);
    setActionNote(res.message);
    setBusyAction(null);
  };

  const handleSubmitReport = async () => {
    if (reportReason.trim().length < 4) {
      setActionNote('Please share a brief reason (at least 4 characters) to report this review.');
      return;
    }
    setBusyAction('report');
    setActionNote(null);
    const res = await onReportReview(review.id, reportReason.trim());
    setActionNote(res.message);
    if (res.ok) {
      setShowReportBox(false);
      setReportReason('');
    }
    setBusyAction(null);
  };

  const handleDelete = async () => {
    if (!onDeleteOwn) return;
    setBusyAction('delete');
    setActionNote(null);
    const res = await onDeleteOwn(review.id);
    if (!res.ok) {
      setActionNote(res.message);
      setBusyAction(null);
    }
  };

  return (
    <article
      data-testid={`review-card-${review.id}`}
      className="border border-[#E6DCD1] bg-[#FBF8F4] p-6 sm:p-7 space-y-4"
    >
      {/* Top Meta Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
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

          <span className="text-sm font-medium text-[#292019]">{review.authorName}</span>

          {review.verifiedPurchase && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#5E7460]">
              <CheckCircle2 size={12} strokeWidth={1.8} aria-hidden="true" />
              Verified Purchase
            </span>
          )}

          {review.reviewStatus !== 'published' && (
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#C49A55] border border-[#C49A55]/60 px-2 py-0.5">
              {REVIEW_STATUS_LABELS[review.reviewStatus]}
            </span>
          )}
        </div>

        <time className="text-xs text-[#78695D]">
          {formatReviewDate(review.publishedAtIso || review.createdAtIso)}
        </time>
      </div>

      {/* Purchased Variant */}
      {review.variantLabel && (
        <p className="text-xs text-[#78695D]">
          Purchased configuration:{' '}
          <span className="text-[#292019]">{review.variantLabel}</span>
        </p>
      )}

      {/* Title & Body */}
      <div className="space-y-2">
        <h3 className="font-serif text-lg sm:text-xl font-normal text-[#292019]">
          {review.title}
        </h3>
        <p className="text-sm leading-relaxed text-[#46403A] whitespace-pre-line">
          {review.body}
        </p>
      </div>

      {/* Optional Detailed Category Ratings */}
      {ratedCategories.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1">
          {ratedCategories.map((cat) => (
            <div
              key={cat.key}
              className="border border-[#E6DCD1] bg-[#F5EEE6]/35 px-3 py-2 space-y-0.5"
            >
              <p className="text-[11px] text-[#78695D] truncate">{cat.label}</p>
              <p className="text-xs font-medium tabular-nums text-[#292019]">
                {review[cat.key]} / 5
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Customer Photos */}
      <ReviewMediaGallery media={review.media} />

      {/* Brand Response */}
      {review.sellerResponse && <ReviewResponse response={review.sellerResponse} />}

      {/* Helpful / Report / Author Controls */}
      <div className="pt-4 border-t border-[#E6DCD1] flex flex-wrap items-center justify-between gap-3">
        {review.reviewStatus === 'published' ? (
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#78695D]">
            <span>Was this review helpful?</span>
            <button
              type="button"
              disabled={busyAction === 'vote' || hasVotedHelpful}
              onClick={() => {
                void handleHelpful();
              }}
              aria-label={`Mark review "${review.title}" as helpful`}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 border text-xs font-medium transition-colors cursor-pointer disabled:cursor-default ${
                hasVotedHelpful
                  ? 'border-[#C49A55] bg-[#F5EEE6] text-[#292019]'
                  : 'border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55]'
              }`}
            >
              <ThumbsUp size={13} strokeWidth={1.6} aria-hidden="true" />
              <span>
                {hasVotedHelpful ? 'Helpful' : 'Yes'} ({review.helpfulCount})
              </span>
            </button>

            {!isOwnReview && !hasReported && (
              <button
                type="button"
                onClick={() => setShowReportBox((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-[#78695D] hover:text-[#292019] cursor-pointer py-1"
              >
                <Flag size={12} strokeWidth={1.6} aria-hidden="true" />
                <span>Report</span>
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#78695D]">
            Visible only to you and our moderation team while awaiting approval.
          </p>
        )}

        {isOwnReview && (
          <div className="flex items-center gap-2">
            {onEditOwn && (
              <button
                type="button"
                onClick={() => onEditOwn(review)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 border border-[#E6DCD1] text-xs font-medium text-[#292019] hover:border-[#C49A55] cursor-pointer"
              >
                <Pencil size={12} strokeWidth={1.6} aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            {onDeleteOwn && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 border border-[#E6DCD1] text-xs font-medium text-[#8C3B2B] hover:border-[#8C3B2B] cursor-pointer"
              >
                <Trash2 size={12} strokeWidth={1.6} aria-hidden="true" />
                <span>Delete</span>
              </button>
            )}
            {onDeleteOwn && confirmDelete && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction === 'delete'}
                  onClick={() => {
                    void handleDelete();
                  }}
                  className="min-h-[34px] px-3 bg-[#8C3B2B] text-[#FBF8F4] text-xs font-medium cursor-pointer"
                >
                  {busyAction === 'delete' ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[34px] px-2.5 border border-[#E6DCD1] text-xs text-[#78695D] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inline Report Form */}
      {showReportBox && (
        <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-4 space-y-3">
          <label className="block text-xs font-medium text-[#292019]">
            Why are you reporting this review?
            <input
              type="text"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              placeholder="e.g., Contains spam, off-topic remarks, or inappropriate language"
              maxLength={300}
              className="mt-1.5 w-full min-h-[38px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-xs text-[#292019] focus:border-[#C49A55] focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busyAction === 'report'}
              onClick={() => {
                void handleSubmitReport();
              }}
              className="min-h-[36px] px-4 bg-[#292019] text-[#FBF8F4] text-xs font-medium cursor-pointer"
            >
              {busyAction === 'report' ? 'Submitting...' : 'Submit Report'}
            </button>
            <button
              type="button"
              onClick={() => setShowReportBox(false)}
              className="min-h-[36px] px-3 border border-[#E6DCD1] text-xs text-[#78695D] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {actionNote && (
        <p role="status" className="text-xs text-[#5E7460]">
          {actionNote}
        </p>
      )}
    </article>
  );
}
