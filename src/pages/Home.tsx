import { useEffect } from 'react';
import { BrandPreviewSection } from '../components/BrandPreviewSection';
import { FeaturedCollection } from '../components/FeaturedCollection';
import { FounderStory } from '../components/FounderStory/FounderStory';
import { HeroSection } from '../components/HeroSection';
import { SectionMotion } from '../components/Motion/SectionMotion';
import { OurCollectionsSection } from '../components/OurCollectionsSection';
import { CrystalViewer } from '../components/ProductExperience/CrystalViewer/CrystalViewer';
import { ProductSlider } from '../components/Sliders/ProductSlider';
import { CustomerStories } from '../components/Testimonials/CustomerStories';
import { TrustBenefitsStrip } from '../components/TrustBenefitsStrip';
import { VisualExcellence } from '../components/VisualExcellence/VisualExcellence';
import { CURATED_COLLECTIONS } from '../data/collections';
import { FEATURED_PRODUCTS, VISUAL_GUIDE_STUDIES, type Product } from '../data/products';
import { SITE_CONFIG } from '../data/siteConfig';
import { applyPageSeo } from '../utils/seo';

interface HomeProps {
  entranceReady?: boolean;
  onSelectProduct: (product: Product) => void;
  onNavigateHref: (href: string) => void;
}

export function Home({
  entranceReady = true,
  onSelectProduct,
  onNavigateHref,
}: HomeProps) {
  useEffect(() => {
    applyPageSeo({
      title: SITE_CONFIG.defaultSeo.title,
      description: SITE_CONFIG.defaultSeo.description,
      canonicalUrl: `${window.location.origin}/`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  const flagshipBlackCrystal = FEATURED_PRODUCTS[3] ?? FEATURED_PRODUCTS[0];

  return (
    <>
      <HeroSection
        eyebrow={SITE_CONFIG.hero.eyebrow}
        headline={SITE_CONFIG.hero.headline}
        description={SITE_CONFIG.hero.description}
        primaryCta={SITE_CONFIG.hero.primaryCta}
        secondaryCta={SITE_CONFIG.hero.secondaryCta}
        image={SITE_CONFIG.hero.image}
        entranceReady={entranceReady}
        onNavigateHref={onNavigateHref}
      />

      <SectionMotion staggerSelector="[data-animate-item]">
        <TrustBenefitsStrip items={SITE_CONFIG.trustHighlights} />
      </SectionMotion>

      <SectionMotion staggerSelector="[data-animate-item]">
        <OurCollectionsSection
          collections={CURATED_COLLECTIONS}
          onNavigateHref={onNavigateHref}
        />
      </SectionMotion>

      <SectionMotion staggerSelector="[data-animate-item]">
        <FeaturedCollection
          heading={SITE_CONFIG.featuredSection.heading}
          subheading={SITE_CONFIG.featuredSection.subheading}
          products={FEATURED_PRODUCTS}
          onSelectProduct={onSelectProduct}
          onNavigateHref={onNavigateHref}
        />
      </SectionMotion>

      <SectionMotion staggerSelector="[data-animate-item]">
        <VisualExcellence />
      </SectionMotion>

      <CrystalViewer
        product={flagshipBlackCrystal}
        selectableProducts={FEATURED_PRODUCTS}
        onViewProduct={onSelectProduct}
      />

      <SectionMotion staggerSelector="[data-animate-item]">
        <ProductSlider
          eyebrow="SIGNATURE CAROUSEL"
          heading="Explore the Black Crystal Collection"
          subheading="Browse our handcrafted obsidian-black crystal necklaces side by side with smooth touch and keyboard navigation."
          products={FEATURED_PRODUCTS}
          onSelectProduct={onSelectProduct}
          sectionId="collection-carousel"
        />
      </SectionMotion>

      <BrandPreviewSection
        eyebrow={SITE_CONFIG.storyPreview.eyebrow}
        heading={SITE_CONFIG.storyPreview.heading}
        paragraphs={SITE_CONFIG.storyPreview.paragraphs}
        visualStudies={VISUAL_GUIDE_STUDIES}
      />

      <FounderStory />

      <SectionMotion staggerSelector="[data-animate-item]">
        <CustomerStories onSelectProduct={onSelectProduct} />
      </SectionMotion>
    </>
  );
}
