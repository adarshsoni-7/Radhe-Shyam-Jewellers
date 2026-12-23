import type { SwiperOptions } from 'swiper/types';

export const PRODUCT_SLIDER_BREAKPOINTS: SwiperOptions['breakpoints'] = {
  0: {
    slidesPerView: 1.2,
    spaceBetween: 16,
  },
  520: {
    slidesPerView: 2,
    spaceBetween: 18,
  },
  840: {
    slidesPerView: 3,
    spaceBetween: 22,
  },
  1180: {
    slidesPerView: 4,
    spaceBetween: 24,
  },
};

export const TESTIMONIAL_SLIDER_BREAKPOINTS: SwiperOptions['breakpoints'] = {
  0: {
    slidesPerView: 1,
    spaceBetween: 16,
  },
  768: {
    slidesPerView: 2,
    spaceBetween: 22,
  },
  1120: {
    slidesPerView: 3,
    spaceBetween: 24,
  },
};

export const SLIDER_A11Y_MESSAGES = {
  prevSlideMessage: 'Previous slide',
  nextSlideMessage: 'Next slide',
  firstSlideMessage: 'This is the first slide',
  lastSlideMessage: 'This is the last slide',
  paginationBulletMessage: 'Go to slide {{index}}',
};
