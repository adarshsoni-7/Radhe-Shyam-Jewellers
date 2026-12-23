import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Product } from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { recordAuditEvent } from './firestoreAuditService';
import { generateSafeRecordId, truncateField } from './phase6Validation';
import {
  rankFeaturedTestimonials,
  type ProductReviewRecord,
  type ReviewFormDraft,
  type ReviewMediaItem,
  type ReviewStatus,
  type SellerResponseRecord,
} from './reviewValidation';

export interface PurchaseEligibilityResult {
  eligibleDeliveredOrderId: string | null;
  eligibleVariantLabel: string | null;
  hasDeliveredOrder: boolean;
  existingReview: ProductReviewRecord | null;
}

export interface ReviewModerationHistoryEntry {
  id: string;
  reviewId: string;
  moderatorUid: string;
  moderatorEmail: string;
  fromStatus: ReviewStatus;
  toStatus: ReviewStatus;
  reason: string;
  createdAtIso: string;
}

function toIsoString(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return typeof val === 'string' ? val : '';
}

function mapSellerResponse(raw: unknown): SellerResponseRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (typeof data.responseText !== 'string' || !data.responseText.trim()) return null;
  return {
    responseText: data.responseText,
    authorUid: String(data.authorUid ?? ''),
    authorName: String(data.authorName ?? 'Shree Radheshyam Atelier'),
    respondedAtIso: toIsoString(data.respondedAt),
    updatedAtIso: toIsoString(data.updatedAt),
  };
}

function mapReviewDoc(id: string, data: Record<string, unknown>): ProductReviewRecord {
  const rawMedia = Array.isArray(data.media) ? data.media : [];
  const media: ReviewMediaItem[] = rawMedia
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry, idx) => ({
      id: String(entry.id ?? `media-${idx}`),
      type: 'image' as const,
      url: String(entry.url ?? ''),
      mimeType: (entry.mimeType === 'image/png' || entry.mimeType === 'image/webp'
        ? entry.mimeType
        : 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp',
      alt: String(entry.alt ?? 'Customer review photograph'),
      width: Number(entry.width ?? 800),
      height: Number(entry.height ?? 800),
    }))
    .filter((item) => Boolean(item.url));

  const parseOptRating = (val: unknown): number | null => {
    if (typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= 5) {
      return val;
    }
    return null;
  };

  return {
    id,
    productId: String(data.productId ?? ''),
    productSlug: String(data.productSlug ?? ''),
    productName: String(data.productName ?? ''),
    productImage: String(data.productImage ?? ''),
    variantLabel: typeof data.variantLabel === 'string' && data.variantLabel ? data.variantLabel : null,
    userId: String(data.userId ?? ''),
    authorName: String(data.authorName ?? 'Verified Customer'),
    orderId: typeof data.orderId === 'string' && data.orderId ? data.orderId : null,
    verifiedPurchase: Boolean(data.verifiedPurchase),
    overallRating: Number(data.overallRating ?? 5),
    crystalClarityRating: parseOptRating(data.crystalClarityRating),
    closureRating: parseOptRating(data.closureRating),
    craftsmanshipRating: parseOptRating(data.craftsmanshipRating),
    comfortRating: parseOptRating(data.comfortRating),
    valueRating: parseOptRating(data.valueRating),
    title: String(data.title ?? ''),
    body: String(data.body ?? ''),
    media,
    reviewStatus: (['pending', 'published', 'rejected', 'flagged'].includes(String(data.reviewStatus))
      ? data.reviewStatus
      : 'pending') as ReviewStatus,
    moderationReason:
      typeof data.moderationReason === 'string' && data.moderationReason ? data.moderationReason : null,
    featuredOnHome: Boolean(data.featuredOnHome),
    helpfulCount: Number(data.helpfulCount ?? 0),
    reportCount: Number(data.reportCount ?? 0),
    sellerResponse: mapSellerResponse(data.sellerResponse),
    publishedAtIso: data.publishedAt ? toIsoString(data.publishedAt) : null,
    createdAtIso: toIsoString(data.createdAt),
    updatedAtIso: toIsoString(data.updatedAt),
  };
}

/**
 * Fetches published reviews for a single product.
 * Always filters by reviewStatus == 'published' so Firestore security rules permit public queries.
 */
export async function fetchPublishedReviewsForProduct(
  productId: string,
  maxCount = 80,
): Promise<ProductReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      where('reviewStatus', '==', 'published'),
      limit(Math.min(maxCount, 100)),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) =>
      mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Fetches the signed-in user's own reviews for a product (including pending or flagged)
 * so customers can view status, edit, or delete their own submission.
 */
export async function fetchUserOwnReviewsForProduct(
  productId: string,
  userId: string,
): Promise<ProductReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, 'reviews'),
      where('userId', '==', userId),
      where('productId', '==', productId),
      limit(10),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) =>
      mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Fetches published reviews across the catalog and ranks them for the Homepage Customer Stories slider.
 */
export async function fetchFeaturedTestimonials(maxCount = 9): Promise<ProductReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, 'reviews'),
      where('reviewStatus', '==', 'published'),
      limit(60),
    );
    const snap = await getDocs(q);
    const allPublished = snap.docs.map((docSnap) =>
      mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
    return rankFeaturedTestimonials(allPublished, maxCount);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Verifies whether the signed-in user has a delivered order containing this product
 * and whether they have already submitted a review for this product.
 */
export async function checkPurchaseEligibility(
  userId: string,
  productId: string,
): Promise<PurchaseEligibilityResult> {
  try {
    const [ordersSnap, existingReviews] = await Promise.all([
      getDocs(query(collection(db, 'orders'), where('userId', '==', userId), limit(50))),
      fetchUserOwnReviewsForProduct(productId, userId),
    ]);

    let eligibleDeliveredOrderId: string | null = null;
    let eligibleVariantLabel: string | null = null;

    for (const orderDoc of ordersSnap.docs) {
      const data = orderDoc.data();
      if (data.orderStatus !== 'delivered') continue;
      const items = Array.isArray(data.items) ? data.items : [];
      const matched = items.find(
        (item: Record<string, unknown>) => String(item.productId ?? '') === productId,
      ) as Record<string, unknown> | undefined;
      if (matched) {
        eligibleDeliveredOrderId = orderDoc.id;
        const variants = Array.isArray(matched.selectedVariants) ? matched.selectedVariants : [];
        const variantText = variants
          .map((v: Record<string, unknown>) => `${v.groupName ?? ''}: ${v.optionLabel ?? ''}`)
          .filter((entry) => entry.trim().length > 2)
          .join(' · ');
        eligibleVariantLabel = variantText || null;
        break;
      }
    }

    return {
      eligibleDeliveredOrderId,
      eligibleVariantLabel,
      hasDeliveredOrder: Boolean(eligibleDeliveredOrderId),
      existingReview: existingReviews[0] ?? null,
    };
  } catch (error) {
    console.error('Eligibility lookup failed:', error);
    return {
      eligibleDeliveredOrderId: null,
      eligibleVariantLabel: null,
      hasDeliveredOrder: false,
      existingReview: null,
    };
  }
}

export async function submitProductReview(input: {
  product: Product;
  userId: string;
  userEmail: string;
  authorName: string;
  orderId: string | null;
  verifiedPurchase: boolean;
  draft: ReviewFormDraft;
}): Promise<ProductReviewRecord> {
  const reviewId = generateSafeRecordId('rev');
  const path = `reviews/${reviewId}`;
  const isVerified = Boolean(input.verifiedPurchase && input.orderId);
  const reviewStatus: ReviewStatus = isVerified ? 'published' : 'pending';

  const sanitizedMedia = input.draft.media.slice(0, 3).map((item) => ({
    id: truncateField(item.id, 64),
    type: 'image' as const,
    url: item.url,
    mimeType: item.mimeType,
    alt: truncateField(item.alt || `Customer photo of ${input.product.name}`, 180),
    width: item.width,
    height: item.height,
  }));

  const payload: Record<string, unknown> = {
    id: reviewId,
    productId: truncateField(input.product.id, 128),
    productSlug: truncateField(input.product.slug, 160),
    productName: truncateField(input.product.name, 160),
    productImage: truncateField(input.product.image, 500),
    variantLabel: input.draft.variantLabel ? truncateField(input.draft.variantLabel, 120) : null,
    userId: truncateField(input.userId, 128),
    authorName: truncateField(input.authorName.trim() || 'Shree Radheshyam Customer', 80),
    orderId: isVerified && input.orderId ? truncateField(input.orderId, 128) : null,
    verifiedPurchase: isVerified,
    overallRating: Math.min(5, Math.max(1, Math.round(input.draft.overallRating))),
    crystalClarityRating: input.draft.crystalClarityRating ?? null,
    closureRating: input.draft.closureRating ?? null,
    craftsmanshipRating: input.draft.craftsmanshipRating ?? null,
    comfortRating: input.draft.comfortRating ?? null,
    valueRating: input.draft.valueRating ?? null,
    title: truncateField(input.draft.title.trim(), 120),
    body: truncateField(input.draft.body.trim(), 2000),
    media: sanitizedMedia,
    reviewStatus,
    moderationReason: null,
    featuredOnHome: false,
    helpfulCount: 0,
    reportCount: 0,
    sellerResponse: null,
    publishedAt: isVerified ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reviews', reviewId), payload);
    const createdSnap = await getDoc(doc(db, 'reviews', reviewId));

    void recordAuditEvent({
      actorUid: input.userId,
      actorEmail: input.userEmail,
      action: 'REVIEW_SUBMITTED',
      targetCollection: 'reviews',
      targetId: reviewId,
      summary: `${isVerified ? 'Verified' : 'Unverified (pending)'} ${payload.overallRating}-star review submitted for ${input.product.name}`,
    });

    if (createdSnap.exists()) {
      return mapReviewDoc(createdSnap.id, createdSnap.data() as Record<string, unknown>);
    }

    const nowIso = new Date().toISOString();
    return {
      id: reviewId,
      productId: input.product.id,
      productSlug: input.product.slug,
      productName: input.product.name,
      productImage: input.product.image,
      variantLabel: input.draft.variantLabel ?? null,
      userId: input.userId,
      authorName: String(payload.authorName),
      orderId: isVerified ? input.orderId : null,
      verifiedPurchase: isVerified,
      overallRating: Number(payload.overallRating),
      crystalClarityRating: input.draft.crystalClarityRating ?? null,
      closureRating: input.draft.closureRating ?? null,
      craftsmanshipRating: input.draft.craftsmanshipRating ?? null,
      comfortRating: input.draft.comfortRating ?? null,
      valueRating: input.draft.valueRating ?? null,
      title: String(payload.title),
      body: String(payload.body),
      media: sanitizedMedia,
      reviewStatus,
      moderationReason: null,
      featuredOnHome: false,
      helpfulCount: 0,
      reportCount: 0,
      sellerResponse: null,
      publishedAtIso: isVerified ? nowIso : null,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnProductReview(input: {
  reviewId: string;
  draft: ReviewFormDraft;
}): Promise<ProductReviewRecord> {
  const path = `reviews/${input.reviewId}`;
  const reviewRef = doc(db, 'reviews', input.reviewId);
  try {
    await updateDoc(reviewRef, {
      overallRating: Math.min(5, Math.max(1, Math.round(input.draft.overallRating))),
      crystalClarityRating: input.draft.crystalClarityRating ?? null,
      closureRating: input.draft.closureRating ?? null,
      craftsmanshipRating: input.draft.craftsmanshipRating ?? null,
      comfortRating: input.draft.comfortRating ?? null,
      valueRating: input.draft.valueRating ?? null,
      title: truncateField(input.draft.title.trim(), 120),
      body: truncateField(input.draft.body.trim(), 2000),
      media: input.draft.media.slice(0, 3),
      updatedAt: serverTimestamp(),
    });
    const updatedSnap = await getDoc(reviewRef);
    if (!updatedSnap.exists()) {
      throw new Error('Review could not be found after update.');
    }
    return mapReviewDoc(updatedSnap.id, updatedSnap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Records a single helpful vote per authenticated user atomically using a Firestore transaction.
 */
export async function voteReviewHelpful(
  reviewId: string,
  voterUid: string,
): Promise<{ alreadyVoted: boolean; helpfulCount: number }> {
  const reviewRef = doc(db, 'reviews', reviewId);
  const voteRef = doc(db, 'reviews', reviewId, 'votes', voterUid);

  try {
    return await runTransaction(db, async (tx) => {
      const [reviewSnap, voteSnap] = await Promise.all([tx.get(reviewRef), tx.get(voteRef)]);
      if (!reviewSnap.exists()) {
        throw new Error('Review not found.');
      }
      const currentCount = Number(reviewSnap.data().helpfulCount ?? 0);
      if (voteSnap.exists()) {
        return { alreadyVoted: true, helpfulCount: currentCount };
      }

      tx.set(voteRef, {
        reviewId,
        userId: voterUid,
        voteType: 'helpful',
        createdAt: serverTimestamp(),
      });
      tx.update(reviewRef, {
        helpfulCount: currentCount + 1,
        updatedAt: serverTimestamp(),
      });

      return { alreadyVoted: false, helpfulCount: currentCount + 1 };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}/votes/${voterUid}`);
  }
}

export async function fetchUserVotedReviewIds(
  reviewIds: readonly string[],
  userId: string,
): Promise<Set<string>> {
  const voted = new Set<string>();
  const checks = reviewIds.slice(0, 20).map(async (reviewId) => {
    try {
      const snap = await getDoc(doc(db, 'reviews', reviewId, 'votes', userId));
      if (snap.exists()) voted.add(reviewId);
    } catch {
      // Ignore individual lookup errors
    }
  });
  await Promise.all(checks);
  return voted;
}

export async function reportProductReview(
  reviewId: string,
  reporterUid: string,
  reason: string,
): Promise<{ alreadyReported: boolean }> {
  const reviewRef = doc(db, 'reviews', reviewId);
  const reportRef = doc(db, 'reviews', reviewId, 'reports', reporterUid);
  const cleanReason = truncateField(reason.trim() || 'Inappropriate or misleading content', 300);

  try {
    return await runTransaction(db, async (tx) => {
      const [reviewSnap, reportSnap] = await Promise.all([tx.get(reviewRef), tx.get(reportRef)]);
      if (!reviewSnap.exists()) {
        throw new Error('Review not found.');
      }
      if (reportSnap.exists()) {
        return { alreadyReported: true };
      }
      const currentReports = Number(reviewSnap.data().reportCount ?? 0);

      tx.set(reportRef, {
        reviewId,
        reportedByUserId: reporterUid,
        reason: cleanReason,
        status: 'open',
        createdAt: serverTimestamp(),
      });
      tx.update(reviewRef, {
        reportCount: currentReports + 1,
        updatedAt: serverTimestamp(),
      });

      return { alreadyReported: false };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}/reports/${reporterUid}`);
  }
}

// ---------------------------------------------------------------------------
// Admin Review Management Operations
// ---------------------------------------------------------------------------

export async function listAllReviewsForAdmin(maxCount = 100): Promise<ProductReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, 'reviews'), limit(Math.min(maxCount, 120)));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => mapReviewDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .sort((a, b) => Date.parse(b.createdAtIso || '0') - Date.parse(a.createdAtIso || '0'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listModerationHistoryForReview(
  reviewId: string,
): Promise<ReviewModerationHistoryEntry[]> {
  const path = `reviews/${reviewId}/moderationHistory`;
  try {
    const snap = await getDocs(query(collection(db, 'reviews', reviewId, 'moderationHistory'), limit(25)));
    return snap.docs
      .map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          reviewId: String(data.reviewId ?? reviewId),
          moderatorUid: String(data.moderatorUid ?? ''),
          moderatorEmail: String(data.moderatorEmail ?? ''),
          fromStatus: (data.fromStatus ?? 'pending') as ReviewStatus,
          toStatus: (data.toStatus ?? 'published') as ReviewStatus,
          reason: String(data.reason ?? ''),
          createdAtIso: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => Date.parse(b.createdAtIso || '0') - Date.parse(a.createdAtIso || '0'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function moderateReviewAsAdmin(input: {
  review: ProductReviewRecord;
  nextStatus: ReviewStatus;
  featuredOnHome: boolean;
  moderationReason: string;
  actor: { uid: string; email: string };
}): Promise<void> {
  const reviewRef = doc(db, 'reviews', input.review.id);
  const cleanReason = truncateField(
    input.moderationReason.trim() || `Status updated to ${input.nextStatus}`,
    300,
  );
  const effectiveFeatured = input.nextStatus === 'published' ? input.featuredOnHome : false;

  const updates: Record<string, unknown> = {
    reviewStatus: input.nextStatus,
    moderationReason: cleanReason,
    featuredOnHome: effectiveFeatured,
    updatedAt: serverTimestamp(),
  };

  if (input.nextStatus === 'published' && !input.review.publishedAtIso) {
    updates.publishedAt = serverTimestamp();
  }

  try {
    await updateDoc(reviewRef, updates);

    if (input.nextStatus !== input.review.reviewStatus || input.moderationReason.trim()) {
      const historyId = generateSafeRecordId('mod');
      await setDoc(doc(db, 'reviews', input.review.id, 'moderationHistory', historyId), {
        reviewId: input.review.id,
        moderatorUid: truncateField(input.actor.uid, 128),
        moderatorEmail: truncateField(input.actor.email, 254),
        fromStatus: input.review.reviewStatus,
        toStatus: input.nextStatus,
        reason: cleanReason,
        createdAt: serverTimestamp(),
      });
    }

    void recordAuditEvent({
      actorUid: input.actor.uid,
      actorEmail: input.actor.email,
      action: 'REVIEW_MODERATED',
      targetCollection: 'reviews',
      targetId: input.review.id,
      summary: `Review for ${input.review.productName} changed from ${input.review.reviewStatus} to ${input.nextStatus}${effectiveFeatured ? ' (Featured on Home)' : ''}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${input.review.id}`);
  }
}

export async function saveSellerResponseAsAdmin(input: {
  review: ProductReviewRecord;
  responseText: string;
  actor: { uid: string; email: string; displayName: string };
}): Promise<void> {
  const reviewRef = doc(db, 'reviews', input.review.id);
  const trimmed = truncateField(input.responseText.trim(), 1000);
  const existingRespondedAt = input.review.sellerResponse?.respondedAtIso
    ? Timestamp.fromDate(new Date(input.review.sellerResponse.respondedAtIso))
    : serverTimestamp();

  const nextResponse = trimmed
    ? {
        responseText: trimmed,
        authorUid: truncateField(input.actor.uid, 128),
        authorName: truncateField(input.actor.displayName.trim() || 'Shree Radheshyam Atelier', 120),
        respondedAt: existingRespondedAt,
        updatedAt: serverTimestamp(),
      }
    : null;

  try {
    await updateDoc(reviewRef, {
      sellerResponse: nextResponse,
      updatedAt: serverTimestamp(),
    });

    void recordAuditEvent({
      actorUid: input.actor.uid,
      actorEmail: input.actor.email,
      action: trimmed ? 'BRAND_RESPONSE_SAVED' : 'BRAND_RESPONSE_REMOVED',
      targetCollection: 'reviews',
      targetId: input.review.id,
      summary: `${trimmed ? 'Saved' : 'Removed'} official brand response on review for ${input.review.productName}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${input.review.id}`);
  }
}
