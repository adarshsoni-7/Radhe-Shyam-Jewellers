import type { Product } from '../data/products';
import type { CartItemPayload, SelectedVariantSummary } from '../utils/cartAdapter';
import { clampQuantity, computeEffectivePricing, type SelectedVariantsMap } from '../utils/pdp';

export interface CartLineItem {
  lineId: string;
  productId: string;
  productSlug: string;
  productName: string;
  crystalType: string;
  productImage: string;
  selectedVariants: readonly SelectedVariantSummary[];
  unitPrice: number;
  currency: string;
  quantity: number;
  maxQuantity: number;
}

export interface PersistedCartState {
  version: 1;
  items: CartLineItem[];
  couponCode: string | null;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export const CART_STORAGE_KEY = 'sr_crystal_cart_v1';

/**
 * Produces a stable, unique line-item ID combining product ID and sorted variant selections
 * so products with different variants never merge into the same line item.
 */
export function buildLineItemId(
  productId: string,
  selectedVariants: readonly Pick<SelectedVariantSummary, 'groupId' | 'optionId'>[],
): string {
  const variantSignature = [...selectedVariants]
    .sort((a, b) => a.groupId.localeCompare(b.groupId))
    .map((variant) => `${variant.groupId}=${variant.optionId}`)
    .join('&');
  return variantSignature ? `${productId}::${variantSignature}` : `${productId}::default`;
}

export function getLineTotal(item: Pick<CartLineItem, 'unitPrice' | 'quantity'>): number {
  return Math.max(0, item.unitPrice * item.quantity);
}

export function getCartItemCount(items: readonly CartLineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

function findProductByIdOrSlug(
  products: readonly Product[],
  productId: string,
  productSlug?: string,
): Product | undefined {
  return products.find(
    (product) => product.id === productId || (productSlug && product.slug === productSlug),
  );
}

function buildVariantsMap(
  selectedVariants: readonly SelectedVariantSummary[],
): SelectedVariantsMap {
  const map: SelectedVariantsMap = {};
  for (const variant of selectedVariants) {
    map[variant.groupId] = variant.optionId;
  }
  return map;
}

export interface CartMutationResult {
  ok: boolean;
  items: CartLineItem[];
  message: string;
  lineItem?: CartLineItem;
}

export function addItemToCart(
  currentItems: readonly CartLineItem[],
  payload: CartItemPayload,
  catalog: readonly Product[],
): CartMutationResult {
  const catalogProduct = findProductByIdOrSlug(catalog, payload.productId, payload.productSlug);

  if (!catalogProduct) {
    return {
      ok: false,
      items: [...currentItems],
      message: 'This piece is no longer listed in the catalog.',
    };
  }

  if (catalogProduct.availability === 'out-of-stock') {
    return {
      ok: false,
      items: [...currentItems],
      message: 'This piece is currently unavailable.',
    };
  }

  if (!Number.isFinite(catalogProduct.price) || catalogProduct.price <= 0) {
    return {
      ok: false,
      items: [...currentItems],
      message: 'Pricing for this piece is temporarily unavailable.',
    };
  }

  const variantsMap = buildVariantsMap(payload.selectedVariants);
  const pricing = computeEffectivePricing(catalogProduct, variantsMap);
  const maxQuantity = Math.max(1, catalogProduct.maxQuantity || 10);
  const lineId = buildLineItemId(catalogProduct.id, payload.selectedVariants);
  const existingIndex = currentItems.findIndex((item) => item.lineId === lineId);

  if (existingIndex === -1) {
    const safeQuantity = clampQuantity(payload.quantity, maxQuantity);
    const created: CartLineItem = {
      lineId,
      productId: catalogProduct.id,
      productSlug: catalogProduct.slug,
      productName: catalogProduct.name,
      crystalType: catalogProduct.crystalType,
      productImage: payload.productImage || catalogProduct.images[0]?.src || catalogProduct.image,
      selectedVariants: [...payload.selectedVariants],
      unitPrice: pricing.unitPrice,
      currency: catalogProduct.currency,
      quantity: safeQuantity,
      maxQuantity,
    };
    return {
      ok: true,
      items: [...currentItems, created],
      message: `${catalogProduct.name} added to your shopping bag.`,
      lineItem: created,
    };
  }

  const existing = currentItems[existingIndex];
  const mergedQuantity = clampQuantity(existing.quantity + payload.quantity, maxQuantity);
  const updated: CartLineItem = {
    ...existing,
    unitPrice: pricing.unitPrice,
    maxQuantity,
    quantity: mergedQuantity,
  };

  const nextItems = currentItems.map((item, idx) => (idx === existingIndex ? updated : item));
  return {
    ok: true,
    items: nextItems,
    message:
      mergedQuantity === existing.quantity
        ? `Maximum available quantity (${maxQuantity}) reached for ${catalogProduct.name}.`
        : `Updated ${catalogProduct.name} quantity to ${mergedQuantity}.`,
    lineItem: updated,
  };
}

export function updateItemQuantity(
  currentItems: readonly CartLineItem[],
  lineId: string,
  nextQuantity: number,
): CartLineItem[] {
  return currentItems.map((item) => {
    if (item.lineId !== lineId) return item;
    return {
      ...item,
      quantity: clampQuantity(nextQuantity, item.maxQuantity),
    };
  });
}

export function updateItemVariant(
  currentItems: readonly CartLineItem[],
  lineId: string,
  groupId: string,
  optionId: string,
  catalog: readonly Product[],
): CartMutationResult {
  const targetIndex = currentItems.findIndex((item) => item.lineId === lineId);
  if (targetIndex === -1) {
    return {
      ok: false,
      items: [...currentItems],
      message: 'Cart item could not be found.',
    };
  }

  const target = currentItems[targetIndex];
  const catalogProduct = findProductByIdOrSlug(catalog, target.productId, target.productSlug);
  if (!catalogProduct) {
    return {
      ok: false,
      items: [...currentItems],
      message: 'Product details are unavailable for variant updates.',
    };
  }

  const group = catalogProduct.variants.find((variantGroup) => variantGroup.id === groupId);
  const option = group?.options.find((opt) => opt.id === optionId);
  if (!group || !option || !option.available) {
    return {
      ok: false,
      items: [...currentItems],
      message: 'The selected option is currently unavailable.',
    };
  }

  const updatedVariants: SelectedVariantSummary[] = target.selectedVariants.some(
    (entry) => entry.groupId === groupId,
  )
    ? target.selectedVariants.map((entry) =>
        entry.groupId === groupId
          ? {
              groupId: group.id,
              groupName: group.name,
              optionId: option.id,
              optionLabel: option.label,
            }
          : entry,
      )
    : [
        ...target.selectedVariants,
        {
          groupId: group.id,
          groupName: group.name,
          optionId: option.id,
          optionLabel: option.label,
        },
      ];

  const newLineId = buildLineItemId(catalogProduct.id, updatedVariants);
  const pricing = computeEffectivePricing(catalogProduct, buildVariantsMap(updatedVariants));

  if (newLineId === lineId) {
    return {
      ok: true,
      items: [...currentItems],
      message: 'Selection unchanged.',
      lineItem: target,
    };
  }

  const existingCollisionIndex = currentItems.findIndex((item) => item.lineId === newLineId);
  if (existingCollisionIndex !== -1) {
    const collided = currentItems[existingCollisionIndex];
    const combinedQuantity = clampQuantity(
      collided.quantity + target.quantity,
      catalogProduct.maxQuantity,
    );
    const mergedLine: CartLineItem = {
      ...collided,
      unitPrice: pricing.unitPrice,
      quantity: combinedQuantity,
    };
    const nextItems = currentItems
      .filter((_, idx) => idx !== targetIndex)
      .map((item) => (item.lineId === newLineId ? mergedLine : item));

    return {
      ok: true,
      items: nextItems,
      message: `Updated variant to ${option.label} and combined matching items.`,
      lineItem: mergedLine,
    };
  }

  const updatedItem: CartLineItem = {
    ...target,
    lineId: newLineId,
    selectedVariants: updatedVariants,
    unitPrice: pricing.unitPrice,
  };

  const nextItems = currentItems.map((item, idx) => (idx === targetIndex ? updatedItem : item));
  return {
    ok: true,
    items: nextItems,
    message: `Updated ${group.name} to ${option.label}.`,
    lineItem: updatedItem,
  };
}

export function removeItemFromCart(
  currentItems: readonly CartLineItem[],
  lineId: string,
): CartLineItem[] {
  return currentItems.filter((item) => item.lineId !== lineId);
}

/**
 * Safely restores non-sensitive cart contents from localStorage, re-validating every item
 * against the live catalog so corrupted, unavailable, or tampered records are discarded.
 */
export function loadCartFromStorage(
  storage: StorageLike | null | undefined,
  catalog: readonly Product[],
): { items: CartLineItem[]; couponCode: string | null } {
  if (!storage) {
    return { items: [], couponCode: null };
  }

  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return { items: [], couponCode: null };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedCartState>;
    if (!parsed || !Array.isArray(parsed.items)) {
      return { items: [], couponCode: null };
    }

    const sanitizedItems: CartLineItem[] = [];
    const seenLineIds = new Set<string>();

    for (const candidate of parsed.items) {
      if (!candidate || typeof candidate !== 'object') continue;
      if (typeof candidate.productId !== 'string') continue;

      const product = findProductByIdOrSlug(
        catalog,
        candidate.productId,
        typeof candidate.productSlug === 'string' ? candidate.productSlug : undefined,
      );
      if (!product || product.availability === 'out-of-stock') continue;
      if (!Number.isFinite(product.price) || product.price <= 0) continue;

      const safeVariants: SelectedVariantSummary[] = [];
      if (Array.isArray(candidate.selectedVariants)) {
        for (const variantEntry of candidate.selectedVariants) {
          if (!variantEntry || typeof variantEntry !== 'object') continue;
          const group = product.variants.find((g) => g.id === variantEntry.groupId);
          const option = group?.options.find(
            (opt) => opt.id === variantEntry.optionId && opt.available,
          );
          if (group && option) {
            safeVariants.push({
              groupId: group.id,
              groupName: group.name,
              optionId: option.id,
              optionLabel: option.label,
            });
          }
        }
      }

      // Ensure required variant groups still have a valid selection
      const missingRequired = product.variants.some(
        (group) => group.required && !safeVariants.some((entry) => entry.groupId === group.id),
      );
      if (missingRequired) continue;

      const lineId = buildLineItemId(product.id, safeVariants);
      if (seenLineIds.has(lineId)) continue;
      seenLineIds.add(lineId);

      const pricing = computeEffectivePricing(product, buildVariantsMap(safeVariants));
      const safeQuantity = clampQuantity(
        typeof candidate.quantity === 'number' ? candidate.quantity : 1,
        product.maxQuantity,
      );

      sanitizedItems.push({
        lineId,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        crystalType: product.crystalType,
        productImage: product.images[0]?.src ?? product.image,
        selectedVariants: safeVariants,
        unitPrice: pricing.unitPrice,
        currency: product.currency,
        quantity: safeQuantity,
        maxQuantity: product.maxQuantity,
      });
    }

    const couponCode =
      typeof parsed.couponCode === 'string' && parsed.couponCode.trim().length > 0
        ? parsed.couponCode.trim().toUpperCase()
        : null;

    return { items: sanitizedItems, couponCode };
  } catch {
    return { items: [], couponCode: null };
  }
}

export function saveCartToStorage(
  storage: StorageLike | null | undefined,
  state: { items: readonly CartLineItem[]; couponCode: string | null },
): void {
  if (!storage) return;
  try {
    const payload: PersistedCartState = {
      version: 1,
      items: [...state.items],
      couponCode: state.couponCode,
    };
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Gracefully ignore storage quota / private-browsing exceptions
  }
}
