import type { Product } from '../data/products';

export type ReviewStatus = 'pending' | 'published' | 'rejected' | 'flagged';

export type ReviewCategoryKey =
  | 'crystalClarityRating'
  | 'closureRating'
  | 'craftsmanshipRating'
  | 'comfortRating'
  | 'valueRating';

export interface ReviewCategoryConfig {
  key: ReviewCategoryKey;
  label: string;
  helper: string;
}

export interface ReviewMediaItem {
  id: string;
  type: 'image';
  url: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  alt: string;
  width: number;
  height: number;
}

export interface SellerResponseRecord {
  responseText: string;
  authorUid: string;
  authorName: string;
  respondedAtIso: string;
  updatedAtIso: string;
}

export interface ProductReviewRecord {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  variantLabel: string | null;
  userId: string;
  authorName: string;
  orderId: string | null;
  verifiedPurchase: boolean;
  overallRating: number;
  crystalClarityRating: number | null;
  closureRating: number | null;
  craftsmanshipRating: number | null;
  comfortRating: number | null;
  valueRating: number | null;
  title: string;
  body: string;
  media: ReviewMediaItem[];
  reviewStatus: ReviewStatus;
  moderationReason: string | null;
  featuredOnHome: boolean;
  helpfulCount: number;
  reportCount: number;
  sellerResponse: SellerResponseRecord | null;
  publishedAtIso: string | null;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface RatingDistributionRow {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export interface CategoryRatingAverage {
  key: ReviewCategoryKey;
  label: string;
  average: number;
  count: number;
}

export interface ReviewSummaryStats {
  totalReviews: number;
  averageRating: number;
  verifiedCount: number;
  withPhotosCount: number;
  distribution: RatingDistributionRow[];
  categoryAverages: CategoryRatingAverage[];
}

export type ReviewSortOption = 'recent' | 'helpful' | 'highest' | 'lowest';

export interface ReviewFilterState {
  rating: 1 | 2 | 3 | 4 | 5 | null;
  withPhotosOnly: boolean;
  verifiedOnly: boolean;
}

export interface ReviewFormDraft {
  overallRating: number;
  crystalClarityRating: number | null;
  closureRating: number | null;
  craftsmanshipRating: number | null;
  comfortRating: number | null;
  valueRating: number | null;
  title: string;
  body: string;
  variantLabel?: string | null;
  media: ReviewMediaItem[];
}

export interface ReviewValidationResult {
  ok: boolean;
  errors: Partial<Record<'overallRating' | 'title' | 'body' | 'media' | 'categories', string>>;
}

export interface ReviewAnalyticsSummary {
  totalReviews: number;
  publishedCount: number;
  pendingCount: number;
  flaggedCount: number;
  rejectedCount: number;
  featuredCount: number;
  averagePublishedRating: number;
  distribution: RatingDistributionRow[];
  recent30DaysCount: number;
  verifiedPublishedCount: number;
}

export const ALL_REVIEW_CATEGORIES: readonly ReviewCategoryConfig[] = [
  {
    key: 'crystalClarityRating',
    label: 'Crystal Clarity & Appearance',
    helper: 'Facet cut, luster, and visual color richness',
  },
  {
    key: 'closureRating',
    label: 'Closure & Clasp Security',
    helper: 'Ease of fastening and reliable everyday hold',
  },
  {
    key: 'craftsmanshipRating',
    label: 'Craftsmanship & Finish',
    helper: 'Bead alignment, metallic finish, and filigree execution',
  },
  {
    key: 'comfortRating',
    label: 'Comfort & Wearability',
    helper: 'Weight balance and smooth drape on the neckline',
  },
  {
    key: 'valueRating',
    label: 'Value for Money',
    helper: 'Overall presentation, packaging, and lasting worth',
  },
] as const;

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  published: 'Published',
  pending: 'Pending Moderation',
  flagged: 'Flagged',
  rejected: 'Rejected',
};

export const MAX_REVIEW_PHOTOS = 3;
export const MAX_RAW_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_ENCODED_IMAGE_BYTES = 140 * 1024;

/**
 * Returns only the detailed rating categories that genuinely apply to this product.
 * For example, closure rating is only included when the product defines a closure type.
 */
export function getApplicableReviewCategories(product: Product): ReviewCategoryConfig[] {
  const hasClosure = Boolean(product.specifications.closureType?.trim());
  const isCrystalPiece = Boolean(
    product.crystalType?.trim() || product.specifications.crystalType?.trim(),
  );

  return ALL_REVIEW_CATEGORIES.filter((category) => {
    if (category.key === 'closureRating') return hasClosure;
    if (category.key === 'crystalClarityRating') return isCrystalPiece;
    return true;
  });
}

function isValidRatingNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

/**
 * Calculates honest aggregate rating metrics from published reviews only.
 * Missing optional category ratings are strictly excluded from category averages
 * and are NEVER treated as 0.
 */
export function calculateReviewSummary(
  reviews: readonly ProductReviewRecord[],
  applicableCategories: readonly ReviewCategoryConfig[] = ALL_REVIEW_CATEGORIES,
): ReviewSummaryStats {
  const published = reviews.filter((review) => review.reviewStatus === 'published');
  const totalReviews = published.length;

  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let ratingSum = 0;
  let verifiedCount = 0;
  let withPhotosCount = 0;

  for (const review of published) {
    const clamped = Math.min(5, Math.max(1, Math.round(review.overallRating))) as 1 | 2 | 3 | 4 | 5;
    counts[clamped] += 1;
    ratingSum += clamped;
    if (review.verifiedPurchase) verifiedCount += 1;
    if (review.media.length > 0) withPhotosCount += 1;
  }

  const averageRating =
    totalReviews > 0 ? Math.round((ratingSum / totalReviews) * 10) / 10 : 0;

  const distribution: RatingDistributionRow[] = ([5, 4, 3, 2, 1] as const).map((stars) => ({
    stars,
    count: counts[stars],
    percentage: totalReviews > 0 ? Math.round((counts[stars] / totalReviews) * 100) : 0,
  }));

  const categoryAverages: CategoryRatingAverage[] = [];
  for (const category of applicableCategories) {
    let sum = 0;
    let count = 0;
    for (const review of published) {
      const value = review[category.key];
      if (isValidRatingNumber(value)) {
        sum += value;
        count += 1;
      }
    }
    if (count > 0) {
      categoryAverages.push({
        key: category.key,
        label: category.label,
        average: Math.round((sum / count) * 10) / 10,
        count,
      });
    }
  }

  return {
    totalReviews,
    averageRating,
    verifiedCount,
    withPhotosCount,
    distribution,
    categoryAverages,
  };
}

function getReviewTimestampMs(review: ProductReviewRecord): number {
  const iso = review.publishedAtIso || review.createdAtIso;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function filterAndSortReviews(
  reviews: readonly ProductReviewRecord[],
  filters: ReviewFilterState,
  sortBy: ReviewSortOption,
): ProductReviewRecord[] {
  const filtered = reviews.filter((review) => {
    if (filters.rating !== null && review.overallRating !== filters.rating) {
      return false;
    }
    if (filters.withPhotosOnly && review.media.length === 0) {
      return false;
    }
    if (filters.verifiedOnly && !review.verifiedPurchase) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'helpful':
        if (b.helpfulCount !== a.helpfulCount) return b.helpfulCount - a.helpfulCount;
        return getReviewTimestampMs(b) - getReviewTimestampMs(a);
      case 'highest':
        if (b.overallRating !== a.overallRating) return b.overallRating - a.overallRating;
        return getReviewTimestampMs(b) - getReviewTimestampMs(a);
      case 'lowest':
        if (a.overallRating !== b.overallRating) return a.overallRating - b.overallRating;
        return getReviewTimestampMs(b) - getReviewTimestampMs(a);
      case 'recent':
      default:
        return getReviewTimestampMs(b) - getReviewTimestampMs(a);
    }
  });
}

/**
 * Selects authentic published reviews for the Homepage Customer Stories section.
 * Balances editorial featured flags, helpfulness, verified status, detail quality, and recency.
 * Never restricts testimonials to 5-star reviews only — honest 3- and 4-star stories
 * are eligible and preserved to maintain brand transparency.
 */
export function rankFeaturedTestimonials(
  reviews: readonly ProductReviewRecord[],
  maxCount = 9,
): ProductReviewRecord[] {
  const published = reviews.filter(
    (review) => review.reviewStatus === 'published' && review.body.trim().length >= 10,
  );
  if (published.length <= 1) return published.slice(0, maxCount);

  const nowMs = Date.now();
  const scoreReview = (review: ProductReviewRecord): number => {
    let score = 0;
    if (review.featuredOnHome) score += 60;
    if (review.verifiedPurchase) score += 20;
    score += Math.min(review.helpfulCount, 25) * 2.5;
    if (review.media.length > 0) score += 12;
    if (review.body.trim().length >= 80) score += 10;

    // Recency bonus up to 15 points over the past 180 days
    const ageDays = Math.max(0, (nowMs - getReviewTimestampMs(review)) / (1000 * 60 * 60 * 24));
    score += Math.max(0, 15 - ageDays * 0.08);
    return score;
  };

  const ranked = [...published].sort((a, b) => {
    const diff = scoreReview(b) - scoreReview(a);
    if (Math.abs(diff) > 0.01) return diff;
    return getReviewTimestampMs(b) - getReviewTimestampMs(a);
  });

  // Ensure balanced representation: if top slice is exclusively 5-star and genuine 3-4 star
  // reviews exist, include at least one candid non-5-star review in the showcased set.
  const selected = ranked.slice(0, maxCount);
  const hasNonFiveStarInSelected = selected.some((review) => review.overallRating < 5);
  if (!hasNonFiveStarInSelected && selected.length >= 3) {
    const candidCandidate = ranked
      .slice(maxCount)
      .find((review) => review.overallRating >= 3 && review.overallRating <= 4);
    if (candidCandidate) {
      selected[selected.length - 1] = candidCandidate;
    }
  }

  return selected;
}

export function computeAdminReviewAnalytics(
  allReviews: readonly ProductReviewRecord[],
  referenceNowMs = Date.now(),
): ReviewAnalyticsSummary {
  let publishedCount = 0;
  let pendingCount = 0;
  let flaggedCount = 0;
  let rejectedCount = 0;
  let featuredCount = 0;
  let recent30DaysCount = 0;

  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  for (const review of allReviews) {
    if (review.reviewStatus === 'published') publishedCount += 1;
    else if (review.reviewStatus === 'pending') pendingCount += 1;
    else if (review.reviewStatus === 'flagged') flaggedCount += 1;
    else if (review.reviewStatus === 'rejected') rejectedCount += 1;

    if (review.featuredOnHome && review.reviewStatus === 'published') {
      featuredCount += 1;
    }

    const createdMs = Date.parse(review.createdAtIso);
    if (Number.isFinite(createdMs) && referenceNowMs - createdMs <= thirtyDaysMs) {
      recent30DaysCount += 1;
    }
  }

  const publishedSummary = calculateReviewSummary(allReviews);

  return {
    totalReviews: allReviews.length,
    publishedCount,
    pendingCount,
    flaggedCount,
    rejectedCount,
    featuredCount,
    averagePublishedRating: publishedSummary.averageRating,
    distribution: publishedSummary.distribution,
    recent30DaysCount,
    verifiedPublishedCount: publishedSummary.verifiedCount,
  };
}

export function validateReviewFormInput(draft: ReviewFormDraft): ReviewValidationResult {
  const errors: ReviewValidationResult['errors'] = {};

  if (!isValidRatingNumber(draft.overallRating)) {
    errors.overallRating = 'Please select an overall rating between 1 and 5 stars.';
  }

  const trimmedTitle = draft.title.trim();
  if (trimmedTitle.length < 2) {
    errors.title = 'Please enter a short review headline (at least 2 characters).';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Review headline must be 120 characters or fewer.';
  }

  const trimmedBody = draft.body.trim();
  if (trimmedBody.length < 10) {
    errors.body = 'Please share at least 10 characters about your experience with this piece.';
  } else if (trimmedBody.length > 2000) {
    errors.body = 'Review text must be 2,000 characters or fewer.';
  }

  const optionalKeys: ReviewCategoryKey[] = [
    'crystalClarityRating',
    'closureRating',
    'craftsmanshipRating',
    'comfortRating',
    'valueRating',
  ];
  for (const key of optionalKeys) {
    const val = draft[key];
    if (val !== null && val !== undefined && !isValidRatingNumber(val)) {
      errors.categories = 'Detailed ratings must be whole stars between 1 and 5.';
      break;
    }
  }

  if (draft.media.length > MAX_REVIEW_PHOTOS) {
    errors.media = `You may attach up to ${MAX_REVIEW_PHOTOS} photographs per review.`;
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Pure magic-byte file signature inspector for uploaded review photographs.
 * Verifies real binary headers rather than trusting file extension or MIME string alone.
 */
export function detectImageSignature(
  bytes: Uint8Array,
): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

/**
 * Safely validates an uploaded image file (extension, MIME, byte size, and magic-byte header),
 * then re-encodes it through an offscreen canvas to strip EXIF metadata and cap storage size.
 */
export async function processSafeReviewImageFile(
  file: File,
  productName: string,
): Promise<{ ok: true; item: ReviewMediaItem } | { ok: false; error: string }> {
  if (!ALLOWED_EXTENSIONS.test(file.name)) {
    return { ok: false, error: 'Only JPG, PNG, and WebP photographs are supported.' };
  }

  if (file.size <= 0 || file.size > MAX_RAW_IMAGE_BYTES) {
    return { ok: false, error: 'Each photograph must be smaller than 5 MB.' };
  }

  const buffer = await file.arrayBuffer();
  const signature = detectImageSignature(new Uint8Array(buffer.slice(0, 16)));
  if (!signature) {
    return {
      ok: false,
      error: 'The selected file did not pass image signature verification. Please upload a valid JPG, PNG, or WebP photo.',
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decoding failed.'));
      el.src = objectUrl;
    });

    const maxEdge = 960;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: false, error: 'Browser image processing is unavailable right now.' };
    }

    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.82;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > MAX_ENCODED_IMAGE_BYTES && quality > 0.42) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > MAX_ENCODED_IMAGE_BYTES * 1.35) {
      return {
        ok: false,
        error: 'This image is too complex to compress cleanly. Please choose a smaller photograph.',
      };
    }

    return {
      ok: true,
      item: {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'image',
        url: dataUrl,
        mimeType: 'image/jpeg',
        alt: `Customer photograph of ${productName}`,
        width,
        height,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Could not decode the selected image. Please try another JPG, PNG, or WebP file.',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatReviewDate(isoString: string | null | undefined): string {
  if (!isoString) return 'Recently';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return 'Recently';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}
