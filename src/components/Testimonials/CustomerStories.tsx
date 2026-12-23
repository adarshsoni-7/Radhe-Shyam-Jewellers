import { useEffect, useState } from 'react';
import { MessageSquareQuote } from 'lucide-react';
import { FEATURED_PRODUCTS, type Product } from '../../data/products';
import { fetchFeaturedTestimonials } from '../../services/reviewService';
import type { ProductReviewRecord } from '../../services/reviewValidation';
import { Button } from '../Button';
import { TestimonialSlider } from '../Sliders/TestimonialSlider';

interface CustomerStoriesProps {
  onSelectProduct: (product: Product) => void;
}

export function CustomerStories({ onSelectProduct }: CustomerStoriesProps) {
  const [stories, setStories] = useState<ProductReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;

    const load = async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (active) {
          setStories([]);
          setError(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => {
            reject(new Error('REVIEWS_TIMEOUT'));
          }, 8000);
        });
        const result = await Promise.race([fetchFeaturedTestimonials(9), timeoutPromise]);
        if (!active) return;
        setStories(result);
        setError(null);
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (
          msg === 'reviews_timeout' ||
          msg.includes('client is offline') ||
          msg.includes('unavailable')
        ) {
          setStories([]);
          setError(null);
        } else {
          console.error('Failed to load homepage customer stories:', err);
          setError('Customer stories are momentarily unavailable.');
        }
      } finally {
        if (timeoutId !== undefined) {
          window.clearTimeout(timeoutId);
        }
        if (active) setLoading(false);
      }
    };

    void load();

    const handleOnline = () => {
      if (active) void load();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  const handleOpenSlug = (slug: string) => {
    const matched = FEATURED_PRODUCTS.find((p) => p.slug === slug) ?? FEATURED_PRODUCTS[3];
    if (matched) onSelectProduct(matched);
  };

  const handleReadAllReviews = () => {
    const targetSlug = stories[0]?.productSlug ?? FEATURED_PRODUCTS[3]?.slug ?? FEATURED_PRODUCTS[0].slug;
    handleOpenSlug(targetSlug);
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.getElementById('customer-reviews')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    });
  };

  return (
    <section
      id="customer-stories"
      aria-labelledby="customer-stories-heading"
      data-testid="customer-stories-section"
      className="scroll-mt-20 w-full bg-[#F5EEE6]/45 border-t border-[#E6DCD1] py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div
          data-animate-item
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12"
        >
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C49A55]">
              STORIES FROM OUR CUSTOMERS.
            </p>
            <h2
              id="customer-stories-heading"
              className="font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]"
            >
              Worn With Love. Shared With Trust.
            </h2>
            <p className="text-[length:var(--type-body-size)] font-normal leading-relaxed text-[#78695D]">
              Every reflection featured here comes directly from genuine customer reviews across
              our crystal jewelry collection — never edited, fabricated, or filtered to five stars only.
            </p>
          </div>

          <div className="shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleReadAllReviews}
            >
              Read All Reviews
            </Button>
          </div>
        </div>

        <div data-animate-item>
        {/* Dynamic Live Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-56 border border-[#E6DCD1] bg-[#FBF8F4] p-6 animate-pulse space-y-4"
              >
                <div className="h-3 w-24 bg-[#E6DCD1]" />
                <div className="h-5 w-3/4 bg-[#E6DCD1]" />
                <div className="h-14 w-full bg-[#F5EEE6]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="border border-[#E6DCD1] bg-[#FBF8F4] p-8 text-center">
            <p className="text-sm text-[#78695D]">{error}</p>
          </div>
        ) : stories.length > 0 ? (
          <TestimonialSlider
            reviews={stories}
            onSelectProductSlug={handleOpenSlug}
          />
        ) : (
          <div className="border border-[#E6DCD1] bg-[#FBF8F4] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
            <div className="mx-auto inline-flex items-center justify-center w-12 h-12 bg-[#F5EEE6] border border-[#E6DCD1] text-[#C49A55]">
              <MessageSquareQuote size={20} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h3 className="font-serif text-[length:var(--type-subsection-size)] font-semibold text-[#292019]">
              Authentic Customer Reflections Begin Here.
            </h3>
            <p className="text-sm leading-relaxed text-[#78695D]">
              We publish only real customer impressions from our live review ledger — never
              placeholder quotes. Explore any piece in the collection to share your honest
              experience after delivery.
            </p>
            <div className="pt-2 flex justify-center">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleReadAllReviews}
              >
                Share the First Review
              </Button>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
