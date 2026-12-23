import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { A11y, Keyboard, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import type { ProductReviewRecord } from '../../services/reviewValidation';
import { TestimonialCard } from '../Testimonials/TestimonialCard';
import { SLIDER_A11Y_MESSAGES, TESTIMONIAL_SLIDER_BREAKPOINTS } from './sliderConfig';

interface TestimonialSliderProps {
  reviews: readonly ProductReviewRecord[];
  onSelectProductSlug?: (slug: string) => void;
}

export function TestimonialSlider({
  reviews,
  onSelectProductSlug,
}: TestimonialSliderProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  if (reviews.length === 0) return null;

  return (
    <div className="space-y-6">
      {reviews.length > 1 && (
        <div className="flex justify-end gap-2">
          <button
            type="button"
            aria-label="Previous customer story"
            onClick={() => swiperRef.current?.slidePrev()}
            className="inline-flex items-center justify-center w-10 h-10 border border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <ChevronLeft size={17} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next customer story"
            onClick={() => swiperRef.current?.slideNext()}
            className="inline-flex items-center justify-center w-10 h-10 border border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
          >
            <ChevronRight size={17} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      )}

      <Swiper
        modules={[Navigation, Pagination, Keyboard, A11y]}
        onSwiper={(instance) => {
          swiperRef.current = instance;
        }}
        breakpoints={TESTIMONIAL_SLIDER_BREAKPOINTS}
        keyboard={{ enabled: true }}
        pagination={{ clickable: true }}
        a11y={SLIDER_A11Y_MESSAGES}
        watchOverflow
        grabCursor
        className="!pb-11"
      >
        {reviews.map((review) => (
          <SwiperSlide key={review.id} className="!h-auto">
            <TestimonialCard
              review={review}
              onSelectProductSlug={onSelectProductSlug}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
