import type { ProductReview } from '../../data/products';

interface ProductReviewsProps {
  productName: string;
  reviews: readonly ProductReview[];
}

export function ProductReviews({ productName, reviews }: ProductReviewsProps) {
  const hasReviews = reviews.length > 0;
  const averageRating = hasReviews
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section
      id="product-reviews"
      aria-labelledby="product-reviews-heading"
      className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-[#E6DCD1]"
    >
      <div className="max-w-3xl">
        <p className="text-[11px] font-medium tracking-[0.2em] text-[#78695D]">
          CLIENT PERSPECTIVES
        </p>
        <h2
          id="product-reviews-heading"
          className="mt-3 font-serif text-2xl sm:text-3xl font-normal text-[#292019]"
        >
          Customer Reviews
        </h2>

        {!hasReviews ? (
          <div className="mt-6 bg-[#F5EEE6]/65 border border-[#E6DCD1] px-6 py-7">
            <p className="text-sm leading-relaxed text-[#78695D]">
              No customer reviews have been submitted for {productName} yet. Verified client
              impressions and photographs will appear here once online orders begin.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E6DCD1]">
              <span className="font-serif text-3xl tabular-nums text-[#292019]">
                {averageRating}
              </span>
              <span className="text-sm text-[#78695D]">
                out of 5 · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            <ul className="divide-y divide-[#E6DCD1]">
              {reviews.map((review) => (
                <li key={review.id} className="py-5 space-y-2">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#78695D]">
                    <span className="font-medium text-[#292019]">{review.author}</span>
                    <span>
                      {review.rating} / 5 · {review.date}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#292019]/85">
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
