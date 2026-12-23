export interface NavItem {
  label: string;
  href: string;
}

export interface SupportTopic {
  id: string;
  label: string;
  title: string;
  summary: string;
}

export interface TrustHighlight {
  id: 'shipping' | 'returns' | 'craft' | 'support';
  title: string;
  description: string;
}

export interface ResponsiveBrandLogo {
  desktopSrc: string;
  tabletSrc: string;
  mobileSrc: string;
  alt: string;
  dimensions: {
    desktop: number;
    tablet: number;
    mobile: number;
  };
}

export const SITE_CONFIG = {
  brandName: 'Shree Radheshyam',
  brandMonogram: 'SR',
  brandLogo: {
    desktopSrc: '/assets/aistudio/rs-logo-transparent.png',
    tabletSrc: '/assets/aistudio/rs-logo-transparent.png',
    mobileSrc: '/assets/aistudio/rs-logo-transparent.png',
    alt: 'RS Necklace and Jewellery luxury monogram logo',
    dimensions: {
      desktop: 88,
      tablet: 80,
      mobile: 72,
    },
  } satisfies ResponsiveBrandLogo,
  brandDescription:
    'Thoughtfully crafted crystal necklaces and heirloom-inspired pieces designed to bring quiet radiance to everyday rituals and celebrations.',
  announcement: 'Discover the beauty of handcrafted crystal jewelry.',
  defaultSeo: {
    title: 'Shree Radheshyam — Handcrafted Crystal Jewelry',
    description:
      'Discover thoughtfully curated crystal jewelry that brings timeless beauty to everyday moments.',
  },
  storePolicies: {
    shippingSummary:
      'Each piece is inspected by hand and packed in a protective keepsake box. Live domestic shipping timelines will activate when online checkout opens.',
    returnsSummary:
      'Unworn jewelry returned in its original packaging is eligible for exchange or return review under our upcoming online store policy.',
    careSummary:
      'Store your crystal necklace flat in a dry soft pouch away from perfumes, moisture, and direct heat. Gently wipe gold-toned beads with a clean, lint-free cloth after wear.',
    packagingNote: 'Protective keepsake presentation box included',
    supportNote: 'Atelier concierge available at concierge@shreeradheshyam.example',
  },
  trustHighlights: [
    {
      id: 'shipping',
      title: 'Keepsake Packaging',
      description: 'Packed safely in a protective box',
    },
    {
      id: 'returns',
      title: 'Exchange Support',
      description: 'Eligible unworn pieces in original box',
    },
    {
      id: 'craft',
      title: 'Hand-Inspected',
      description: 'Faceted crystals & gold-toned finishes',
    },
    {
      id: 'support',
      title: 'Atelier Concierge',
      description: 'Direct assistance for orders & care',
    },
  ] satisfies TrustHighlight[],
  hero: {
    eyebrow: 'NEW COLLECTION',
    headline: 'Elegance, Inspired by Nature.',
    description:
      'Discover thoughtfully curated crystal jewelry that brings timeless beauty to everyday moments.',
    primaryCta: {
      label: 'Explore Collection',
      href: '/collections',
    },
    secondaryCta: {
      label: 'Discover Our Story',
      href: '/#our-story',
    },
    image: {
      src: '/assets/aistudio/hero-black-crystal-necklace.png',
      alt: 'Isolated single-strand faceted black crystal necklace with gold clasp and sculpted gold filigree centerpiece bead',
      caption: 'Signature Black Crystal & Gold Clasp Necklace',
    },
  },
  featuredSection: {
    heading: 'Signature Pieces',
    subheading: 'Hand-selected crystal necklaces crafted for quiet radiance and lasting wear.',
  },
  storyPreview: {
    eyebrow: 'ATELIER PHILOSOPHY',
    heading: 'Crafted with Quiet Precision',
    paragraphs: [
      'Each piece in our collection begins with carefully selected faceted crystals, balanced with delicate gold-toned accents for effortless drape and lasting brilliance.',
      'Designed to move gracefully from intimate daily wear to festive occasions, our foundational catalog celebrates clean silhouettes and tactile craftsmanship.',
    ],
  },
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Collection', href: '/collections' },
    { label: 'About', href: '/#our-story' },
  ] satisfies NavItem[],
  exploreLinks: [
    { label: 'Home', href: '/' },
    { label: 'Shop All', href: '/shop' },
    { label: 'Collections', href: '/collections' },
    { label: 'About Us', href: '/#our-story' },
    { label: '360° Crystal View', href: '/#crystal-360-experience' },
  ] satisfies NavItem[],
  accountLinks: [
    { label: 'My Account', href: '/account' },
    { label: 'My Orders', href: '/account' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Track Order', href: '/track-order' },
  ] satisfies NavItem[],
  supportTopics: [
    {
      id: 'contact',
      label: 'Contact Us',
      title: 'Contact Our Atelier',
      summary:
        'For collection inquiries and wholesale appointments, reach our concierge team at concierge@shreeradheshyam.example. Full inquiry forms will launch in the next storefront release.',
    },
    {
      id: 'faqs',
      label: 'FAQs',
      title: 'Frequently Asked Questions',
      summary:
        'Store crystal jewelry in a soft dry pouch away from perfumes and moisture. Gently polish gold-toned beads with a lint-free cloth after wear.',
    },
    {
      id: 'shipping',
      label: 'Shipping Information',
      title: 'Shipping & Packaging',
      summary:
        'Each necklace is prepared in a protective velvet-lined keepsake box. Complete domestic and express delivery options will be activated at checkout launch.',
    },
    {
      id: 'returns',
      label: 'Returns and Exchanges',
      title: 'Returns & Exchanges',
      summary:
        'Unworn pieces in original packaging will be eligible for straightforward exchanges once online ordering opens in our upcoming phase.',
    },
  ] satisfies SupportTopic[],
  socialLinks: [
    { label: 'Instagram', href: '/#footer' },
    { label: 'Pinterest', href: '/#footer' },
    { label: 'Facebook', href: '/#footer' },
  ],
  newsletter: {
    heading: 'Stay Connected.',
    description:
      'Enter your email to join RadheShyam Crystal Jewel and receive a personal welcome invitation directly to your inbox.',
    placeholder: 'Enter your email address',
    buttonLabel: 'Receive Invitation',
  },
  legal: {
    copyright: '© 2026 Shree Radheshyam. All rights reserved.',
    links: [
      { id: 'privacy', label: 'Privacy Policy' },
      { id: 'terms', label: 'Terms of Service' },
    ],
  },
};
