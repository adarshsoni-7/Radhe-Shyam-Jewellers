import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { CuratedCollection } from '../data/collections';
import { getCollectionsPath, getShopPath } from '../utils/router';
import { Button } from './Button';

interface OurCollectionsSectionProps {
  collections: readonly CuratedCollection[];
  onNavigateHref: (href: string) => void;
}

function CollectionPreviewTile({
  collection,
  onNavigateHref,
}: {
  collection: CuratedCollection;
  onNavigateHref: (href: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const href = getShopPath(collection.slug);

  return (
    <a
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigateHref(href);
      }}
      className="collection-card group block rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#F0E6DC] border border-[#E6DCD1]">
        {failed ? (
          <div className="h-full w-full flex items-center justify-center p-4 text-center">
            <span className="font-serif text-lg text-[#292019]">{collection.title}</span>
          </div>
        ) : (
          <img
            src={collection.image}
            alt={collection.imageAlt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: collection.objectPosition ?? '50% 45%' }}
            onError={() => setFailed(true)}
            className="collection-card-img h-full w-full object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#292019]/50 via-[#292019]/10 to-transparent"
        />
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl sm:text-[22px] font-semibold leading-tight text-[#FBF8F4]">
              {collection.title}
            </h3>
            <p className="text-[11px] font-semibold text-[#FBF8F4]/85 mt-0.5 tabular-nums">
              {collection.productIds.length}{' '}
              {collection.productIds.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="collection-card-arrow inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FBF8F4]/92 text-[#402309] shrink-0"
          >
            <ArrowRight size={15} strokeWidth={1.8} />
          </span>
        </div>
      </div>
    </a>
  );
}

export function OurCollectionsSection({
  collections,
  onNavigateHref,
}: OurCollectionsSectionProps) {
  const bridalCollection = collections[0];

  return (
    <section
      aria-labelledby="our-collections-heading"
      className="w-full bg-[#FBF8F4] py-14 sm:py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div
          data-animate-item
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A96C20]">
              CURATED EDIT
            </p>
            <h2
              id="our-collections-heading"
              className="mt-2 font-serif text-[length:var(--type-section-size)] font-semibold leading-[1.15] tracking-[-0.01em] text-[#292019]"
            >
              Our Collections
            </h2>
          </div>

          <a
            href={getCollectionsPath()}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigateHref(getCollectionsPath());
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#402309] hover:text-[#A96C20] transition-colors py-1 self-start sm:self-auto"
          >
            <span>View All Collections</span>
            <ArrowRight
              size={15}
              strokeWidth={1.8}
              aria-hidden="true"
              className="transition-transform duration-250 group-hover:translate-x-1"
            />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {collections.map((collection) => (
            <div key={collection.id} data-animate-item>
              <CollectionPreviewTile
                collection={collection}
                onNavigateHref={onNavigateHref}
              />
            </div>
          ))}
        </div>

        {/* Wide Editorial Promotional Banner (matching reference 01) */}
        {bridalCollection && (
          <div
            data-animate-item
            className="mt-12 sm:mt-14 relative overflow-hidden rounded-[18px] bg-[#F0E6DC] border border-[#E6DCD1] grid grid-cols-1 lg:grid-cols-12 items-center"
          >
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A96C20]">
                FEATURED EDIT
              </p>
              <h3 className="font-serif text-[length:var(--type-page-size)] font-semibold leading-[1.1] text-[#292019]">
                The {bridalCollection.title} Edit
              </h3>
              <p className="text-[length:var(--type-body-size)] leading-relaxed text-[#78695D] max-w-md">
                {bridalCollection.subtitle}. Crafted with multi-faceted obsidian crystals and warm antique gold-toned accents.
              </p>
              <div className="pt-2">
                <Button
                  href={getShopPath(bridalCollection.slug)}
                  variant="primary"
                  size="md"
                  onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onNavigateHref(getShopPath(bridalCollection.slug));
                  }}
                >
                  <span>Explore Now</span>
                  <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 h-[240px] sm:h-[300px] lg:h-[340px] w-full overflow-hidden">
              <img
                src={bridalCollection.image}
                alt={bridalCollection.imageAlt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
