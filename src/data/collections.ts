import { FEATURED_PRODUCTS, type Product } from './products';

export interface CuratedCollection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  productIds: readonly string[];
}

export const CURATED_COLLECTIONS: readonly CuratedCollection[] = [
  {
    id: 'statement-festive',
    slug: 'statement-festive',
    title: 'Bridal & Festive',
    subtitle: 'Heirloom twin-strand and geometric statement silhouettes',
    image: '/src/assets/images/lotus_lifestyle_worn_1797319446140.jpg',
    imageAlt: 'Lifestyle view of the Heirloom Lotus Crystal Necklace worn over warm champagne silk',
    objectPosition: '50% 42%',
    productIds: ['product-001', 'product-004'],
  },
  {
    id: 'minimal-everyday',
    slug: 'minimal-everyday',
    title: 'Everyday Collection',
    subtitle: 'Feather-light single strands designed for daily grace',
    image: '/src/assets/images/aurelia_lifestyle_worn_1797319447178.jpg',
    imageAlt: 'Lifestyle portrait of the Aurelia Gold Crystal Strand resting at the collarbone',
    objectPosition: '50% 40%',
    productIds: ['product-002', 'product-003'],
  },
  {
    id: 'minimal-gold',
    slug: 'minimal-gold',
    title: 'Minimal Collection',
    subtitle: 'Fine gold-toned micro-beads and sculpted fluted accents',
    image: '/src/assets/images/craftsmanship_pendant_setting_1797328383872.jpg',
    imageAlt: 'Close-up craftsmanship view of gold-toned pendant setting and crystal beadwork',
    objectPosition: '50% 48%',
    productIds: ['product-003', 'product-002'],
  },
  {
    id: 'signature-noir',
    slug: 'signature-noir',
    title: 'Signature Noir',
    subtitle: 'Hand-selected faceted obsidian-black crystal necklaces',
    image: '/src/assets/images/detail_lifestyle_worn_1797272255624.jpg',
    imageAlt: 'Editorial lifestyle photograph of the Noir Faceted Crystal Pendant worn at the collarbone',
    objectPosition: '50% 42%',
    productIds: ['product-001', 'product-002', 'product-003', 'product-004'],
  },
];

export function getCollectionBySlug(slug?: string): CuratedCollection | undefined {
  if (!slug) return undefined;
  return CURATED_COLLECTIONS.find((item) => item.slug === slug);
}

export function getProductsForCollection(
  collectionSlug: string | undefined,
  allProducts: readonly Product[] = FEATURED_PRODUCTS,
): Product[] {
  const collection = getCollectionBySlug(collectionSlug);
  if (!collection) return [...allProducts];
  const idSet = new Set(collection.productIds);
  return allProducts.filter((product) => idSet.has(product.id));
}
