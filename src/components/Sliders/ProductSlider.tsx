import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { A11y, Keyboard, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Product } from '../../data/products';
import { ProductCard } from '../ProductCard';
import { PRODUCT_SLIDER_BREAKPOINTS, SLIDER_A11Y_MESSAGES } from './sliderConfig';

interface ProductSliderProps {
  eyebrow?: string;
  heading: string;
  subheading?: string;
  products: readonly Product[];
  onSelectProduct: (product: Product) => void;
  sectionId?: string;
  variant?: 'section' | 'embedded';
}

export function ProductSlider({
  eyebrow = 'CURATED CAROUSEL',
  heading,
  subheading,
  products,
  onSelectProduct,
  sectionId,
  variant = 'section',
}: ProductSliderProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  if (products.length === 0) return null;

  const isSection = variant === 'section';

  return (
    <section
      id={sectionId}
      aria-labelledby={`product-slider-heading-${sectionId ?? variant}`}
      data-testid={`product-slider-${sectionId ?? variant}`}
      className={
        isSection
          ? 'w-full bg-[#FBF8F4] border-t border-[#E6DCD1] py-16 sm:py-20'
          : 'w-full border-t border-[#E6DCD1] pt-14 sm:pt-16 mt-14 sm:mt-16'
      }
    >
      <div className={isSection ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-10' : ''}>
        <div
          data-animate-item
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div className="max-w-xl space-y-2">
            {eyebrow && (
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C49A55]">
                {eyebrow}
              </p>
            )}
            <h2
              id={`product-slider-heading-${sectionId ?? variant}`}
              className="font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]"
            >
              {heading}
            </h2>
            {subheading && (
              <p className="text-[length:var(--type-body-size)] font-normal leading-relaxed text-[#78695D]">{subheading}</p>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              aria-label={`Previous ${heading}`}
              onClick={() => swiperRef.current?.slidePrev()}
              className="inline-flex items-center justify-center w-10 h-10 border border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <ChevronLeft size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Next ${heading}`}
              onClick={() => swiperRef.current?.slideNext()}
              className="inline-flex items-center justify-center w-10 h-10 border border-[#E6DCD1] bg-[#FBF8F4] text-[#292019] hover:border-[#C49A55] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
            >
              <ChevronRight size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div data-animate-item className="sr-swiper-container">
          <Swiper
            modules={[Navigation, Pagination, Keyboard, A11y]}
            onSwiper={(instance) => {
              swiperRef.current = instance;
            }}
            breakpoints={PRODUCT_SLIDER_BREAKPOINTS}
            keyboard={{ enabled: true }}
            pagination={{ clickable: true }}
            a11y={SLIDER_A11Y_MESSAGES}
            watchOverflow
            grabCursor
            className="!pb-11"
          >
            {products.map((product) => (
              <SwiperSlide key={product.id} className="!h-auto">
                <ProductCard product={product} onSelect={onSelectProduct} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
