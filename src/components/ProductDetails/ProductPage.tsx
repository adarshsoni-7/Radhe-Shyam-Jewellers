import { useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '../../data/products';
import { buildCartItemPayload, type AddToCartHandler } from '../../utils/cartAdapter';
import {
  computeEffectivePricing,
  getDefaultVariantSelections,
  getRelatedProducts,
  type SelectedVariantsMap,
} from '../../utils/pdp';
import { SectionMotion } from '../Motion/SectionMotion';
import { MobilePurchaseBar } from './MobilePurchaseBar';
import { ProductAccordion } from './ProductAccordion';
import { ProductActions } from './ProductActions';
import { ProductGallery } from './ProductGallery';
import { ProductInformation } from './ProductInformation';
import { ProductPricing } from './ProductPricing';
import { ProductSpecifications } from './ProductSpecifications';
import { ProductVariants } from './ProductVariants';
import { QuantitySelector } from './QuantitySelector';
import { ShippingInformation } from './ShippingInformation';
import { CrystalViewer } from '../ProductExperience/CrystalViewer/CrystalViewer';
import { ProductInspection } from '../ProductExperience/ProductInspection/ProductInspection';
import { ProductReviewsSection } from '../Reviews/ProductReviewsSection';
import { ProductSlider } from '../Sliders/ProductSlider';

interface ProductPageProps {
  product: Product;
  allProducts: readonly Product[];
  onNavigateHome: (hash?: string) => void;
  onNavigateProduct: (slug: string) => void;
  onAddToCart: AddToCartHandler;
  onOpenBag: () => void;
  onOpenPolicy: (topicId: string) => void;
}

export function ProductPage({
  product,
  allProducts,
  onNavigateHome,
  onNavigateProduct,
  onAddToCart,
  onOpenBag,
  onOpenPolicy,
}: ProductPageProps) {
  const [selectedVariants, setSelectedVariants] = useState<SelectedVariantsMap>(() =>
    getDefaultVariantSelections(product),
  );
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);
  const [showMobileBar, setShowMobileBar] = useState(false);

  const primaryActionsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedVariants(getDefaultVariantSelections(product));
    setQuantity(1);
    setFeedback(null);
    setIsSubmitting(false);
  }, [product]);

  useEffect(() => {
    const target = primaryActionsRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isAboveViewport = entry.boundingClientRect.bottom < 0;
        setShowMobileBar(!entry.isIntersecting && isAboveViewport);
      },
      { threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [product]);

  const pricing = useMemo(
    () => computeEffectivePricing(product, selectedVariants),
    [product, selectedVariants],
  );

  const relatedProducts = useMemo(
    () => getRelatedProducts(allProducts, product, 3),
    [allProducts, product],
  );

  const handleSelectVariant = (groupId: string, optionId: string) => {
    setSelectedVariants((prev) => ({ ...prev, [groupId]: optionId }));
    if (feedback) setFeedback(null);
  };

  const handleAddToCart = async () => {
    if (isSubmitting) return;

    const prepared = buildCartItemPayload(product, selectedVariants, quantity);
    if (!prepared.ok) {
      setFeedback({ type: 'error', message: prepared.error });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await onAddToCart(prepared.payload);
      setFeedback({
        type: result.ok ? 'success' : 'error',
        message: result.message,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not save your selection right now. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FBF8F4] pb-20 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
        {/* Primary Two-Column Layout (Gallery 7 cols / Sticky Purchase Panel 5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Multi-Angle Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery productName={product.name} images={product.images} />
          </div>

          {/* Right Column: Contiguous Sticky Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-6">
            <ProductInformation
              category={product.category}
              crystalType={product.crystalType}
              name={product.name}
              description={product.description}
              reviews={product.reviews}
            />

            <ProductPricing
              pricing={pricing}
              currency={product.currency}
              availability={product.availability}
            />

            <ProductVariants
              variants={product.variants}
              selectedVariants={selectedVariants}
              currency={product.currency}
              onSelectOption={handleSelectVariant}
            />

            <QuantitySelector
              quantity={quantity}
              maxQuantity={product.maxQuantity}
              disabled={product.availability === 'out-of-stock'}
              onChange={setQuantity}
            />

            <ProductActions
              ref={primaryActionsRef}
              productId={product.id}
              productName={product.name}
              availability={product.availability}
              unitPrice={pricing.unitPrice}
              quantity={quantity}
              currency={product.currency}
              isSubmitting={isSubmitting}
              feedback={feedback}
              onAddToCart={handleAddToCart}
              onOpenBag={onOpenBag}
            />

            <ShippingInformation onOpenPolicy={onOpenPolicy} />
          </div>
        </div>

        {/* Detailed Description & Factual Specifications */}
        <SectionMotion key={`specs-${product.id}`}>
          <ProductSpecifications product={product} />
        </SectionMotion>

        {/* Interactive 360° Crystal Viewer */}
        <CrystalViewer product={product} variant="embedded" />

        {/* Crystal Clarity, Closure, Craftsmanship & Worn Inspection */}
        <SectionMotion key={`inspection-${product.id}`}>
          <ProductInspection product={product} />
        </SectionMotion>

        {/* Expandable 5-Panel Accordion */}
        <SectionMotion key={`accordion-${product.id}`}>
          <ProductAccordion product={product} />
        </SectionMotion>

        {/* Related Products Slider ("You May Also Love") */}
        <SectionMotion key={`related-${product.id}`} staggerSelector="[data-animate-item]">
          <ProductSlider
            eyebrow="CURATED PAIRINGS"
            heading="You May Also Love"
            products={relatedProducts}
            onSelectProduct={(selected) => onNavigateProduct(selected.slug)}
            sectionId="related-products"
            variant="embedded"
          />
        </SectionMotion>

        {/* Database-Connected Customer Reviews System */}
        <SectionMotion key={`reviews-${product.id}`}>
          <ProductReviewsSection product={product} />
        </SectionMotion>
      </div>

      {/* Compact Mobile Sticky Purchase Bar */}
      <MobilePurchaseBar
        visible={showMobileBar}
        productName={product.name}
        unitPrice={pricing.unitPrice}
        currency={product.currency}
        availability={product.availability}
        isSubmitting={isSubmitting}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
