import type { Product } from '../data/products';
import {
  clampQuantity,
  computeEffectivePricing,
  validateVariantSelections,
  type SelectedVariantsMap,
} from './pdp';

export interface SelectedVariantSummary {
  groupId: string;
  groupName: string;
  optionId: string;
  optionLabel: string;
}

export interface CartItemPayload {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  selectedVariants: readonly SelectedVariantSummary[];
  unitPrice: number;
  currency: string;
  quantity: number;
}

export interface CartAdapterResult {
  ok: boolean;
  message: string;
  payload?: CartItemPayload;
}

export type AddToCartHandler = (payload: CartItemPayload) => Promise<CartAdapterResult> | CartAdapterResult;

/**
 * Validates selections and creates the standardized CartItemPayload for Phase 5 integration.
 */
export function buildCartItemPayload(
  product: Product,
  selectedVariants: SelectedVariantsMap,
  quantity: number,
): { ok: true; payload: CartItemPayload } | { ok: false; error: string } {
  if (product.availability === 'out-of-stock') {
    return {
      ok: false,
      error: 'This piece is currently unavailable.',
    };
  }

  const variantCheck = validateVariantSelections(product, selectedVariants);
  if (!variantCheck.valid) {
    return {
      ok: false,
      error: variantCheck.error ?? 'Please complete all required selections.',
    };
  }

  const safeQuantity = clampQuantity(quantity, product.maxQuantity);
  const pricing = computeEffectivePricing(product, selectedVariants);

  const selectedSummaries: SelectedVariantSummary[] = [];
  for (const group of product.variants) {
    const selectedId = selectedVariants[group.id];
    if (!selectedId) continue;
    const option = group.options.find((opt) => opt.id === selectedId);
    if (option) {
      selectedSummaries.push({
        groupId: group.id,
        groupName: group.name,
        optionId: option.id,
        optionLabel: option.label,
      });
    }
  }

  return {
    ok: true,
    payload: {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productImage: product.images[0]?.src ?? product.image,
      selectedVariants: selectedSummaries,
      unitPrice: pricing.unitPrice,
      currency: product.currency,
      quantity: safeQuantity,
    },
  };
}
