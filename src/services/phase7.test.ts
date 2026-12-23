import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PRODUCTS } from '../data/products';
import { getProductInspectionCategories } from '../components/ProductExperience/ProductInspection/inspectionData';
import {
  clampViewerZoomDistance,
  computeNearbyFrameIndices,
  resolveViewerAssetConfig,
} from './viewerAssetService';
import {
  calculateReviewSummary,
  computeAdminReviewAnalytics,
  detectImageSignature,
  filterAndSortReviews,
  getApplicableReviewCategories,
  rankFeaturedTestimonials,
  validateReviewFormInput,
  type ProductReviewRecord,
} from './reviewValidation';

function makeReview(overrides: Partial<ProductReviewRecord> = {}): ProductReviewRecord {
  return {
    id: 'rev-1',
    productId: 'product-004',
    productSlug: 'noir-faceted-crystal-pendant',
    productName: 'Noir Faceted Crystal Pendant',
    productImage: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.06.22_PM_b8af32ed.jpeg',
    variantLabel: 'Chain Length: 18 in',
    userId: 'user-1',
    authorName: 'Ananya',
    orderId: 'ord-1',
    verifiedPurchase: true,
    overallRating: 5,
    crystalClarityRating: 5,
    closureRating: null,
    craftsmanshipRating: 4,
    comfortRating: null,
    valueRating: 5,
    title: 'Crisp black crystal facets',
    body: 'The bicone facets reflect soft candlelight beautifully and the clasp sits comfortably at the nape.',
    media: [],
    reviewStatus: 'published',
    moderationReason: null,
    featuredOnHome: false,
    helpfulCount: 3,
    reportCount: 0,
    sellerResponse: null,
    publishedAtIso: '2026-12-10T10:00:00.000Z',
    createdAtIso: '2026-12-10T10:00:00.000Z',
    updatedAtIso: '2026-12-10T10:00:00.000Z',
    ...overrides,
  };
}

test('calculateReviewSummary excludes missing category ratings instead of treating them as 0', () => {
  const reviews: ProductReviewRecord[] = [
    makeReview({
      id: 'rev-1',
      overallRating: 5,
      crystalClarityRating: 5,
      closureRating: null,
      craftsmanshipRating: 4,
      comfortRating: null,
      valueRating: null,
    }),
    makeReview({
      id: 'rev-2',
      overallRating: 4,
      crystalClarityRating: null,
      closureRating: 4,
      craftsmanshipRating: 5,
      comfortRating: null,
      valueRating: null,
    }),
    // Pending review must not affect published summary
    makeReview({
      id: 'rev-3',
      overallRating: 1,
      reviewStatus: 'pending',
    }),
  ];

  const summary = calculateReviewSummary(reviews);
  assert.equal(summary.totalReviews, 2);
  assert.equal(summary.averageRating, 4.5);

  const clarity = summary.categoryAverages.find((c) => c.key === 'crystalClarityRating');
  assert.ok(clarity);
  assert.equal(clarity.average, 5);
  assert.equal(clarity.count, 1);

  const closure = summary.categoryAverages.find((c) => c.key === 'closureRating');
  assert.ok(closure);
  assert.equal(closure.average, 4);
  assert.equal(closure.count, 1);

  const craft = summary.categoryAverages.find((c) => c.key === 'craftsmanshipRating');
  assert.ok(craft);
  assert.equal(craft.average, 4.5);
  assert.equal(craft.count, 2);

  // Unrated categories must not appear with average 0
  assert.equal(
    summary.categoryAverages.some((c) => c.key === 'comfortRating'),
    false,
  );
});

test('getApplicableReviewCategories omits closure rating if product has no closureType', () => {
  const base = FEATURED_PRODUCTS[3];
  const withClosure = getApplicableReviewCategories(base);
  assert.equal(
    withClosure.some((c) => c.key === 'closureRating'),
    true,
  );

  const withoutClosure = getApplicableReviewCategories({
    ...base,
    specifications: { ...base.specifications, closureType: null },
  });
  assert.equal(
    withoutClosure.some((c) => c.key === 'closureRating'),
    false,
  );
});

test('filterAndSortReviews filters by rating, photos, verified purchase and sorts deterministically', () => {
  const reviews: ProductReviewRecord[] = [
    makeReview({
      id: 'r-recent-4',
      overallRating: 4,
      verifiedPurchase: false,
      helpfulCount: 1,
      publishedAtIso: '2026-12-14T10:00:00.000Z',
    }),
    makeReview({
      id: 'r-helpful-5',
      overallRating: 5,
      verifiedPurchase: true,
      helpfulCount: 12,
      media: [
        {
          id: 'p1',
          type: 'image',
          url: 'data:image/jpeg;base64,abc',
          mimeType: 'image/jpeg',
          alt: 'Photo',
          width: 400,
          height: 400,
        },
      ],
      publishedAtIso: '2026-12-09T10:00:00.000Z',
    }),
    makeReview({
      id: 'r-low-3',
      overallRating: 3,
      verifiedPurchase: true,
      helpfulCount: 5,
      publishedAtIso: '2026-12-12T10:00:00.000Z',
    }),
  ];

  const byHelpful = filterAndSortReviews(
    reviews,
    { rating: null, withPhotosOnly: false, verifiedOnly: false },
    'helpful',
  );
  assert.deepEqual(
    byHelpful.map((r) => r.id),
    ['r-helpful-5', 'r-low-3', 'r-recent-4'],
  );

  const onlyPhotosVerified = filterAndSortReviews(
    reviews,
    { rating: null, withPhotosOnly: true, verifiedOnly: true },
    'recent',
  );
  assert.deepEqual(
    onlyPhotosVerified.map((r) => r.id),
    ['r-helpful-5'],
  );

  const lowestFirst = filterAndSortReviews(
    reviews,
    { rating: null, withPhotosOnly: false, verifiedOnly: false },
    'lowest',
  );
  assert.equal(lowestFirst[0].id, 'r-low-3');
});

test('rankFeaturedTestimonials preserves balanced non-5-star honest reviews', () => {
  const reviews: ProductReviewRecord[] = [
    makeReview({ id: 'five-1', overallRating: 5, featuredOnHome: true, helpfulCount: 10 }),
    makeReview({ id: 'five-2', overallRating: 5, featuredOnHome: true, helpfulCount: 9 }),
    makeReview({ id: 'five-3', overallRating: 5, featuredOnHome: true, helpfulCount: 8 }),
    makeReview({ id: 'honest-4', overallRating: 4, featuredOnHome: false, helpfulCount: 2 }),
  ];

  const selected = rankFeaturedTestimonials(reviews, 3);
  assert.equal(selected.length, 3);
  assert.equal(
    selected.some((r) => r.id === 'honest-4'),
    true,
  );
});

test('computeAdminReviewAnalytics counts statuses and recent 30-day activity accurately', () => {
  const now = Date.parse('2026-12-15T12:00:00.000Z');
  const analytics = computeAdminReviewAnalytics(
    [
      makeReview({ id: 'a1', reviewStatus: 'published', featuredOnHome: true, createdAtIso: '2026-12-10T10:00:00.000Z' }),
      makeReview({ id: 'a2', reviewStatus: 'pending', createdAtIso: '2026-12-14T10:00:00.000Z' }),
      makeReview({ id: 'a3', reviewStatus: 'flagged', createdAtIso: '2026-10-01T10:00:00.000Z' }),
      makeReview({ id: 'a4', reviewStatus: 'rejected', createdAtIso: '2026-12-01T10:00:00.000Z' }),
    ],
    now,
  );

  assert.equal(analytics.totalReviews, 4);
  assert.equal(analytics.publishedCount, 1);
  assert.equal(analytics.pendingCount, 1);
  assert.equal(analytics.flaggedCount, 1);
  assert.equal(analytics.rejectedCount, 1);
  assert.equal(analytics.featuredCount, 1);
  assert.equal(analytics.recent30DaysCount, 3);
});

test('validateReviewFormInput enforces required rating, headline, and body length', () => {
  const invalid = validateReviewFormInput({
    overallRating: 0,
    crystalClarityRating: null,
    closureRating: null,
    craftsmanshipRating: null,
    comfortRating: null,
    valueRating: null,
    title: 'A',
    body: 'Too short',
    media: [],
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors.overallRating);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.body);

  const valid = validateReviewFormInput({
    overallRating: 5,
    crystalClarityRating: 5,
    closureRating: null,
    craftsmanshipRating: 4,
    comfortRating: null,
    valueRating: null,
    title: 'Lovely everyday drape',
    body: 'Wore this necklace for an entire evening and the faceted black crystals caught warm light effortlessly.',
    media: [],
  });
  assert.equal(valid.ok, true);
});

test('detectImageSignature verifies real JPEG, PNG, WebP magic bytes and rejects invalid payloads', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x20, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const fakeSvg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

  assert.equal(detectImageSignature(jpeg), 'image/jpeg');
  assert.equal(detectImageSignature(png), 'image/png');
  assert.equal(detectImageSignature(webp), 'image/webp');
  assert.equal(detectImageSignature(fakeSvg), null);
  assert.equal(detectImageSignature(new Uint8Array([1, 2, 3])), null);
});

test('viewerAssetService resolves 3D profile, clamps zoom distance, and wraps sequence frame preloads', () => {
  const noir = FEATURED_PRODUCTS[3];
  const cfg = resolveViewerAssetConfig(noir);
  assert.equal(cfg.mode, 'procedural-3d');
  assert.equal(cfg.profile, 'noir-pendant');

  assert.equal(clampViewerZoomDistance(1.0, 2.35, 6.0), 2.35);
  assert.equal(clampViewerZoomDistance(9.5, 2.35, 6.0), 6.0);
  assert.equal(clampViewerZoomDistance(4.2, 2.35, 6.0), 4.2);

  const nearby = computeNearbyFrameIndices(0, 36, 2);
  assert.deepEqual(nearby, [34, 35, 0, 1, 2]);
});

test('getProductInspectionCategories exposes genuine closureType and hides closure tab when unavailable', () => {
  const lotus = FEATURED_PRODUCTS[0];
  const categories = getProductInspectionCategories(lotus);
  const closure = categories.find((c) => c.id === 'closure');
  assert.ok(closure);
  assert.match(closure.title, /Screw barrel clasp/);

  const withoutClosure = getProductInspectionCategories({
    ...lotus,
    specifications: { ...lotus.specifications, closureType: null },
  });
  assert.equal(
    withoutClosure.some((c) => c.id === 'closure'),
    false,
  );
});
