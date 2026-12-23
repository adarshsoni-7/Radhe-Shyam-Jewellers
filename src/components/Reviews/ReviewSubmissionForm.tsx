import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, ImagePlus, ShieldCheck, Star, X } from 'lucide-react';
import type { Product } from '../../data/products';
import { useAuth } from '../../hooks/useAuth';
import type { PurchaseEligibilityResult } from '../../services/reviewService';
import {
  MAX_REVIEW_PHOTOS,
  processSafeReviewImageFile,
  validateReviewFormInput,
  type ProductReviewRecord,
  type ReviewCategoryConfig,
  type ReviewCategoryKey,
  type ReviewFormDraft,
} from '../../services/reviewValidation';
import { GoogleSignInButton } from '../GoogleSignInButton';

interface ReviewSubmissionFormProps {
  product: Product;
  applicableCategories: readonly ReviewCategoryConfig[];
  eligibility: PurchaseEligibilityResult;
  editingReview: ProductReviewRecord | null;
  onCancel: () => void;
  onSubmitNew: (draft: ReviewFormDraft) => Promise<{ ok: boolean; message: string }>;
  onSubmitEdit: (
    reviewId: string,
    draft: ReviewFormDraft,
  ) => Promise<{ ok: boolean; message: string }>;
}

export function ReviewSubmissionForm({
  product,
  applicableCategories,
  eligibility,
  editingReview,
  onCancel,
  onSubmitNew,
  onSubmitEdit,
}: ReviewSubmissionFormProps) {
  const { user, authLoading, signInWithGoogle } = useAuth();

  const [draft, setDraft] = useState<ReviewFormDraft>(() =>
    editingReview
      ? {
          overallRating: editingReview.overallRating,
          crystalClarityRating: editingReview.crystalClarityRating,
          closureRating: editingReview.closureRating,
          craftsmanshipRating: editingReview.craftsmanshipRating,
          comfortRating: editingReview.comfortRating,
          valueRating: editingReview.valueRating,
          title: editingReview.title,
          body: editingReview.body,
          variantLabel: editingReview.variantLabel,
          media: [...editingReview.media],
        }
      : {
          overallRating: 0,
          crystalClarityRating: null,
          closureRating: null,
          craftsmanshipRating: null,
          comfortRating: null,
          valueRating: null,
          title: '',
          body: '',
          variantLabel: eligibility.eligibleVariantLabel,
          media: [],
        },
  );

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'overallRating' | 'title' | 'body' | 'media' | 'categories', string>>
  >({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverFeedback, setServerFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  const handleSetCategoryRating = (key: ReviewCategoryKey, stars: number) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key] === stars ? null : stars,
    }));
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_REVIEW_PHOTOS - draft.media.length;
    if (remainingSlots <= 0) {
      setFieldErrors((prev) => ({
        ...prev,
        media: `Maximum ${MAX_REVIEW_PHOTOS} photographs reached.`,
      }));
      return;
    }

    setUploadingPhoto(true);
    setFieldErrors((prev) => ({ ...prev, media: undefined }));

    for (const file of files.slice(0, remainingSlots)) {
      const processed = await processSafeReviewImageFile(file, product.name);
      if (processed.ok) {
        setDraft((prev) => ({
          ...prev,
          media: [...prev.media, processed.item].slice(0, MAX_REVIEW_PHOTOS),
        }));
      } else {
        setFieldErrors((prev) => ({ ...prev, media: processed.error }));
      }
    }

    setUploadingPhoto(false);
  };

  const handleRemovePhoto = (mediaId: string) => {
    setDraft((prev) => ({
      ...prev,
      media: prev.media.filter((item) => item.id !== mediaId),
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateReviewFormInput(draft);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    setServerFeedback(null);

    const result = editingReview
      ? await onSubmitEdit(editingReview.id, draft)
      : await onSubmitNew(draft);

    setSubmitting(false);
    setServerFeedback({
      type: result.ok ? 'success' : 'error',
      message: result.message,
    });

    if (result.ok) {
      setTimeout(() => {
        onCancel();
      }, 900);
    }
  };

  if (!user) {
    return (
      <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-6 sm:p-8 space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
            CUSTOMER CONTRIBUTION
          </p>
          <h3 className="font-serif text-2xl font-normal text-[#292019]">
            Share Your Experience.
          </h3>
          <p className="text-sm text-[#78695D] max-w-xl">
            Sign in with your Google account so we can verify any delivered orders for{' '}
            <span className="text-[#292019] font-medium">{product.name}</span> and tie your
            review securely to your profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <GoogleSignInButton
            label="Sign in with Google to Review"
            loading={authLoading}
            onClick={() => {
              void signInWithGoogle();
            }}
          />
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] px-4 border border-[#E6DCD1] text-xs font-medium text-[#78695D] hover:text-[#292019] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      noValidate
      data-testid="review-submission-form"
      className="border border-[#C49A55]/60 bg-[#FBF8F4] p-6 sm:p-8 space-y-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E6DCD1] pb-4">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
            {editingReview ? 'EDIT YOUR REVIEW' : 'SHARE YOUR EXPERIENCE.'}
          </p>
          <h3 className="font-serif text-2xl font-normal text-[#292019]">
            {editingReview ? `Update Review for ${product.name}` : `Review ${product.name}`}
          </h3>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Close review form"
          className="inline-flex items-center justify-center w-9 h-9 border border-[#E6DCD1] text-[#78695D] hover:text-[#292019] cursor-pointer"
        >
          <X size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {/* Purchase Verification Status Notice */}
      {!editingReview && (
        <div className="flex items-start gap-2.5 bg-[#F5EEE6]/60 border border-[#E6DCD1] p-3.5 text-xs text-[#292019]">
          {eligibility.hasDeliveredOrder ? (
            <>
              <CheckCircle2 size={16} strokeWidth={1.7} className="text-[#5E7460] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <span className="font-medium text-[#5E7460]">Verified Purchase Confirmed:</span>{' '}
                We matched a delivered order for this piece. Your review will be published with
                the Verified Purchase badge.
              </p>
            </>
          ) : (
            <>
              <ShieldCheck size={16} strokeWidth={1.7} className="text-[#C49A55] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[#5F574F]">
                No delivered order was found under this account yet. You may still share an
                impression — it will be marked unverified and reviewed by our atelier moderation
                team before publishing.
              </p>
            </>
          )}
        </div>
      )}

      {/* Overall Rating Selector */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-medium uppercase tracking-[0.14em] text-[#292019]">
          Overall Rating <span className="text-[#8C3B2B]">*</span>
        </legend>
        <div className="flex items-center gap-1.5">
          {([1, 2, 3, 4, 5] as const).map((stars) => {
            const active = stars <= draft.overallRating;
            return (
              <button
                key={stars}
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, overallRating: stars }));
                  setFieldErrors((prev) => ({ ...prev, overallRating: undefined }));
                }}
                aria-label={`Rate ${stars} out of 5 stars`}
                aria-pressed={draft.overallRating === stars}
                className="p-1.5 text-[#C49A55] hover:scale-110 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
              >
                <Star
                  size={24}
                  strokeWidth={1.6}
                  fill={active ? '#C49A55' : 'none'}
                  aria-hidden="true"
                />
              </button>
            );
          })}
          {draft.overallRating > 0 && (
            <span className="ml-2 text-xs font-medium text-[#292019] tabular-nums">
              {draft.overallRating} / 5
            </span>
          )}
        </div>
        {fieldErrors.overallRating && (
          <p role="alert" className="text-xs text-[#8C3B2B]">
            {fieldErrors.overallRating}
          </p>
        )}
      </fieldset>

      {/* Optional Detailed Category Ratings */}
      <div className="space-y-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#292019]">
            Detailed Craftsmanship Ratings{' '}
            <span className="font-normal text-[#78695D] normal-case tracking-normal">
              (Optional — leave unrated if not applicable)
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {applicableCategories.map((category) => {
            const selected = draft[category.key];
            return (
              <div
                key={category.key}
                className="border border-[#E6DCD1] bg-[#F5EEE6]/30 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#292019]">{category.label}</p>
                  <p className="text-[11px] text-[#78695D] truncate">{category.helper}</p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleSetCategoryRating(category.key, star)}
                      aria-label={`${category.label}: ${star} stars`}
                      className="p-0.5 text-[#C49A55] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C49A55]"
                    >
                      <Star
                        size={15}
                        strokeWidth={1.6}
                        fill={selected !== null && star <= selected ? '#C49A55' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Headline & Body */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="review-title-input"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#292019]"
          >
            Review Headline <span className="text-[#8C3B2B]">*</span>
          </label>
          <input
            id="review-title-input"
            type="text"
            value={draft.title}
            maxLength={120}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, title: event.target.value }));
              setFieldErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="Summarize your impression in a few words"
            className="mt-1.5 w-full min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3.5 text-sm text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
          />
          {fieldErrors.title && (
            <p role="alert" className="mt-1 text-xs text-[#8C3B2B]">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="review-body-input"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#292019]"
          >
            Your Experience <span className="text-[#8C3B2B]">*</span>
          </label>
          <textarea
            id="review-body-input"
            rows={4}
            value={draft.body}
            maxLength={2000}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, body: event.target.value }));
              setFieldErrors((prev) => ({ ...prev, body: undefined }));
            }}
            placeholder="Share details on crystal sparkle, clasp security, comfort, or how you styled this piece..."
            className="mt-1.5 w-full bg-[#FBF8F4] border border-[#E6DCD1] p-3.5 text-sm text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-[11px] text-[#78695D]">
            <span>{fieldErrors.body ? <span role="alert" className="text-[#8C3B2B]">{fieldErrors.body}</span> : 'Minimum 10 characters'}</span>
            <span className="tabular-nums">{draft.body.length} / 2000</span>
          </div>
        </div>
      </div>

      {/* Optional Photograph Uploads */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#292019]">
            Add Photographs{' '}
            <span className="font-normal text-[#78695D] normal-case tracking-normal">
              (Optional, up to {MAX_REVIEW_PHOTOS} JPG/PNG/WebP photos, max 5 MB each)
            </span>
          </p>

          {draft.media.length < MAX_REVIEW_PHOTOS && (
            <label className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 border border-[#E6DCD1] bg-[#FBF8F4] text-xs font-medium text-[#292019] hover:border-[#C49A55] cursor-pointer">
              <ImagePlus size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>{uploadingPhoto ? 'Verifying Photo...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploadingPhoto}
                onChange={(event) => {
                  void handlePhotoUpload(event);
                }}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {fieldErrors.media && (
          <p role="alert" className="text-xs text-[#8C3B2B]">
            {fieldErrors.media}
          </p>
        )}

        {draft.media.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {draft.media.map((item) => (
              <div key={item.id} className="relative w-20 h-20 border border-[#E6DCD1] bg-[#F5EEE6]">
                <img
                  src={item.url}
                  alt={item.alt}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(item.id)}
                  aria-label="Remove uploaded photograph"
                  className="absolute -top-2 -right-2 inline-flex items-center justify-center w-6 h-6 bg-[#292019] text-[#FBF8F4] cursor-pointer"
                >
                  <X size={12} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {serverFeedback && (
        <div
          role={serverFeedback.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 text-xs sm:text-sm border ${
            serverFeedback.type === 'error'
              ? 'bg-[#FDF4F2] border-[#8C3B2B]/40 text-[#8C3B2B]'
              : 'bg-[#F5EEE6] border-[#C49A55] text-[#292019]'
          }`}
        >
          {serverFeedback.message}
        </div>
      )}

      {/* Submit Controls */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting || uploadingPhoto}
          className="inline-flex items-center justify-center min-h-[44px] px-6 bg-[#292019] text-[#FBF8F4] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3A352F] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting
            ? 'Saving Review...'
            : editingReview
              ? 'Save Changes'
              : 'Submit Review'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-5 border border-[#E6DCD1] text-xs font-medium uppercase tracking-[0.12em] text-[#78695D] hover:text-[#292019] cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
