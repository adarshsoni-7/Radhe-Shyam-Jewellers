import type { Product, ProductVariantOption } from '../data/products';

export type SelectedVariantsMap = Record<string, string>;

export interface EffectivePricing {
  unitPrice: number;
  originalPrice: number | null;
  discountPercent: number | null;
}

export interface VariantValidationResult {
  valid: boolean;
  missingGroupNames: string[];
  unavailableOptionLabels: string[];
  error: string | null;
}

export interface PinCodeCheckResult {
  valid: boolean;
  normalizedPin: string;
  message: string;
}

/**
 * Retrieves a product by its URL slug.
 */
export function getProductBySlug(
  products: readonly Product[],
  slug: string,
): Product | null {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  return products.find((p) => p.slug.toLowerCase() === normalized) ?? null;
}

/**
 * Builds default variant selections from a product's variant configuration.
 */
export function getDefaultVariantSelections(product: Product): SelectedVariantsMap {
  const selections: SelectedVariantsMap = {};
  for (const group of product.variants) {
    if (group.defaultOptionId) {
      const defaultOpt = group.options.find(
        (opt) => opt.id === group.defaultOptionId && opt.available,
      );
      if (defaultOpt) {
        selections[group.id] = defaultOpt.id;
        continue;
      }
    }
    const firstAvailable = group.options.find((opt) => opt.available);
    if (firstAvailable) {
      selections[group.id] = firstAvailable.id;
    }
  }
  return selections;
}

/**
 * Calculates effective unit price, original price, and genuine discount percentage.
 */
export function computeEffectivePricing(
  product: Product,
  selectedVariants: SelectedVariantsMap,
): EffectivePricing {
  let adjustment = 0;

  for (const group of product.variants) {
    const selectedId = selectedVariants[group.id];
    if (!selectedId) continue;
    const option: ProductVariantOption | undefined = group.options.find(
      (opt) => opt.id === selectedId,
    );
    if (option && typeof option.priceAdjustment === 'number') {
      adjustment += option.priceAdjustment;
    }
  }

  const unitPrice = Math.max(0, product.price + adjustment);
  const adjustedOriginal =
    product.originalPrice !== null ? Math.max(0, product.originalPrice + adjustment) : null;

  if (adjustedOriginal !== null && adjustedOriginal > unitPrice) {
    const discountPercent = Math.round(
      ((adjustedOriginal - unitPrice) / adjustedOriginal) * 100,
    );
    return {
      unitPrice,
      originalPrice: adjustedOriginal,
      discountPercent: discountPercent > 0 ? discountPercent : null,
    };
  }

  return {
    unitPrice,
    originalPrice: null,
    discountPercent: null,
  };
}

/**
 * Validates that all required variant groups have an available selection.
 */
export function validateVariantSelections(
  product: Product,
  selectedVariants: SelectedVariantsMap,
): VariantValidationResult {
  const missingGroupNames: string[] = [];
  const unavailableOptionLabels: string[] = [];

  for (const group of product.variants) {
    const selectedId = selectedVariants[group.id];
    if (!selectedId) {
      if (group.required) {
        missingGroupNames.push(group.name);
      }
      continue;
    }

    const option = group.options.find((opt) => opt.id === selectedId);
    if (!option) {
      if (group.required) {
        missingGroupNames.push(group.name);
      }
    } else if (!option.available) {
      unavailableOptionLabels.push(`${group.name}: ${option.label}`);
    }
  }

  if (missingGroupNames.length > 0) {
    return {
      valid: false,
      missingGroupNames,
      unavailableOptionLabels,
      error: `Please select ${missingGroupNames.join(' and ')} before continuing.`,
    };
  }

  if (unavailableOptionLabels.length > 0) {
    return {
      valid: false,
      missingGroupNames,
      unavailableOptionLabels,
      error: `Selected option is currently unavailable (${unavailableOptionLabels.join(', ')}).`,
    };
  }

  return {
    valid: true,
    missingGroupNames: [],
    unavailableOptionLabels: [],
    error: null,
  };
}

/**
 * Clamps a requested quantity between 1 and the configured upper limit.
 */
export function clampQuantity(value: number, maxQuantity: number): number {
  const safeMax = Math.max(1, Math.floor(maxQuantity));
  if (!Number.isFinite(value)) return 1;
  return Math.min(safeMax, Math.max(1, Math.floor(value)));
}

/**
 * Returns curated related products while guaranteeing the current product is excluded.
 */
export function getRelatedProducts(
  allProducts: readonly Product[],
  currentProduct: Product,
  limit = 4,
): Product[] {
  const bySlug = new Map(allProducts.map((p) => [p.slug, p]));
  const picked: Product[] = [];
  const seen = new Set<string>([currentProduct.slug]);

  for (const relatedSlug of currentProduct.relatedProducts) {
    if (picked.length >= limit) break;
    if (seen.has(relatedSlug)) continue;
    const match = bySlug.get(relatedSlug);
    if (match) {
      picked.push(match);
      seen.add(match.slug);
    }
  }

  for (const candidate of allProducts) {
    if (picked.length >= limit) break;
    if (seen.has(candidate.slug)) continue;
    picked.push(candidate);
    seen.add(candidate.slug);
  }

  return picked;
}

/**
 * Validates an Indian 6-digit PIN code without fabricating courier delivery dates.
 */
export function validateIndianPinCode(rawPin: string): PinCodeCheckResult {
  const normalizedPin = rawPin.trim();
  if (!normalizedPin) {
    return {
      valid: false,
      normalizedPin,
      message: 'Please enter a 6-digit Indian PIN code.',
    };
  }

  if (!/^[1-9][0-9]{5}$/.test(normalizedPin)) {
    return {
      valid: false,
      normalizedPin,
      message: 'Enter a valid 6-digit Indian PIN code (for example, 400001).',
    };
  }

  return {
    valid: true,
    normalizedPin,
    message: `PIN ${normalizedPin} recorded. Live serviceability and estimated delivery timelines will be shown once our shipping partner is connected in Phase 5.`,
  };
}

/**
 * Builds valid Schema.org Product JSON-LD structured data for SEO.
 */
export function buildProductJsonLd(
  product: Product,
  canonicalUrl: string,
  unitPrice: number,
  brandName: string,
): Record<string, unknown> {
  const availabilitySchema =
    product.availability === 'out-of-stock'
      ? 'https://schema.org/OutOfStock'
      : product.availability === 'low-stock'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    category: product.category,
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    image: product.images.map((img) => img.src),
    url: canonicalUrl,
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: product.currencyCode,
      price: String(unitPrice),
      availability: availabilitySchema,
    },
  };

  if (product.reviews.length > 0) {
    const avg =
      product.reviews.reduce((sum, review) => sum + review.rating, 0) /
      product.reviews.length;
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(avg.toFixed(1)),
      reviewCount: product.reviews.length,
    };
  }

  return schema;
}
