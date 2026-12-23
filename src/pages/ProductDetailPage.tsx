import { useEffect } from 'react';
import { Button } from '../components/Button';
import { ProductPage } from '../components/ProductDetails/ProductPage';
import { FEATURED_PRODUCTS } from '../data/products';
import { SITE_CONFIG } from '../data/siteConfig';
import type { AddToCartHandler } from '../utils/cartAdapter';
import { buildProductJsonLd, getProductBySlug } from '../utils/pdp';
import { applyPageSeo } from '../utils/seo';

interface ProductDetailPageProps {
  slug: string;
  onNavigateHome: (hash?: string) => void;
  onNavigateProduct: (slug: string) => void;
  onAddToCart: AddToCartHandler;
  onOpenBag: () => void;
  onOpenPolicy: (topicId: string) => void;
}

export function ProductDetailPage({
  slug,
  onNavigateHome,
  onNavigateProduct,
  onAddToCart,
  onOpenBag,
  onOpenPolicy,
}: ProductDetailPageProps) {
  const product = getProductBySlug(FEATURED_PRODUCTS, slug);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    if (!product) {
      applyPageSeo({
        title: `Piece Not Found — ${SITE_CONFIG.brandName}`,
        description: SITE_CONFIG.defaultSeo.description,
        canonicalUrl,
        ogType: 'website',
        jsonLd: null,
      });
      return;
    }

    const jsonLd = buildProductJsonLd(
      product,
      canonicalUrl,
      product.price,
      SITE_CONFIG.brandName,
    );

    applyPageSeo({
      title: `${product.name} — ${SITE_CONFIG.brandName}`,
      description: product.description,
      canonicalUrl,
      ogType: 'product',
      jsonLd,
    });
  }, [product, slug]);

  if (!product) {
    return (
      <section
        aria-labelledby="product-not-found-heading"
        className="w-full bg-[#FBF8F4] py-24 sm:py-32 px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-xl mx-auto text-center space-y-5">
          <p className="text-xs font-medium tracking-[0.2em] text-[#78695D]">
            COLLECTION ARCHIVE
          </p>
          <h1
            id="product-not-found-heading"
            className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
          >
            This Piece Could Not Be Found.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#78695D]">
            The jewelry piece you requested is not currently listed in our catalog preview.
            Explore our available crystal creations below.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <Button
              href="/#collection"
              variant="primary"
              size="md"
              onClick={(event) => {
                event.preventDefault();
                onNavigateHome('collection');
              }}
            >
              Return to Collection
            </Button>
            <Button
              href="/"
              variant="secondary"
              size="md"
              onClick={(event) => {
                event.preventDefault();
                onNavigateHome();
              }}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <ProductPage
      product={product}
      allProducts={FEATURED_PRODUCTS}
      onNavigateHome={onNavigateHome}
      onNavigateProduct={onNavigateProduct}
      onAddToCart={onAddToCart}
      onOpenBag={onOpenBag}
      onOpenPolicy={onOpenPolicy}
    />
  );
}
