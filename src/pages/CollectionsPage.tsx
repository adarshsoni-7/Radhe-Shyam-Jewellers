import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CURATED_COLLECTIONS, type CuratedCollection } from '../data/collections';
import { SITE_CONFIG } from '../data/siteConfig';
import { getShopPath } from '../utils/router';
import { applyPageSeo } from '../utils/seo';

interface CollectionsPageProps {
  onNavigateShop: (collectionSlug?: string) => void;
}

function CollectionEditorialCard({
  collection,
  onNavigateShop,
}: {
  collection: CuratedCollection;
  onNavigateShop: (collectionSlug?: string) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const href = getShopPath(collection.slug);

  return (
    <a
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigateShop(collection.slug);
      }}
      data-testid={`collection-card-${collection.slug}`}
      className="collection-card group relative block overflow-hidden rounded-[18px] bg-[#F0E6DC] border border-[#E6DCD1] aspect-[16/10] sm:aspect-[16/9.5] shadow-[0_12px_32px_-24px_rgba(41,32,25,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
    >
      {imageFailed ? (
        <div className="h-full w-full flex items-center justify-center bg-[#F0E6DC] p-6 text-center">
          <span className="font-serif text-2xl text-[#292019]">{collection.title}</span>
        </div>
      ) : (
        <img
          src={collection.image}
          alt={collection.imageAlt}
          loading="eager"
          decoding="async"
          style={{ objectPosition: collection.objectPosition ?? '50% 44%' }}
          onError={() => setImageFailed(true)}
          className="collection-card-img h-full w-full object-cover"
        />
      )}

      {/* Soft warm cream editorial scrim on the left/bottom matching reference 03 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(251,248,244,0.94)_0%,rgba(245,238,230,0.72)_28%,rgba(245,238,230,0.12)_52%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-[linear-gradient(to_top,rgba(251,248,244,0.82)_0%,rgba(245,238,230,0.28)_55%,transparent_100%)]"
      />

      <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 max-w-[50%] sm:max-w-[44%]">
        <h2 className="font-serif text-[clamp(1.55rem,2.3vw,2.2rem)] font-semibold leading-[1.06] text-[#292019] text-balance">
          {collection.title}
        </h2>
        <p className="mt-1.5 text-xs sm:text-[13px] font-medium leading-snug text-[#5C4F43] line-clamp-2 hidden sm:block">
          {collection.subtitle}
        </p>
        <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.04em] text-[#402309]">
          <span className="tabular-nums">
            {collection.productIds.length}{' '}
            {collection.productIds.length === 1 ? 'Piece' : 'Pieces'}
          </span>
          <ArrowRight
            size={18}
            strokeWidth={1.65}
            aria-hidden="true"
            className="collection-card-arrow text-[#402309]"
          />
        </div>
      </div>
    </a>
  );
}

export function CollectionsPage({ onNavigateShop }: CollectionsPageProps) {
  useEffect(() => {
    applyPageSeo({
      title: `Collections — ${SITE_CONFIG.brandName}`,
      description: 'Discover our curated handcrafted crystal necklace collections.',
      canonicalUrl: `${window.location.origin}/collections`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  return (
    <section
      aria-labelledby="collections-page-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-14 lg:py-18"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl">
          <h1
            id="collections-page-heading"
            className="font-serif text-[length:var(--type-page-size)] font-semibold leading-[1.1] tracking-[-0.015em] text-[#292019]"
          >
            Collections
          </h1>
          <p className="mt-2.5 text-[length:var(--type-body-size)] text-[#78695D] leading-relaxed">
            Discover our curated crystal necklace collections, crafted for everyday grace and heirloom occasions.
          </p>
        </header>

        <div className="mt-9 sm:mt-11 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {CURATED_COLLECTIONS.map((collection) => (
            <CollectionEditorialCard
              key={collection.id}
              collection={collection}
              onNavigateShop={onNavigateShop}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
