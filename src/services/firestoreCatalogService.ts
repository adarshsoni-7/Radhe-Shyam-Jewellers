import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { FEATURED_PRODUCTS, type Product, type ProductAvailability } from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { recordAuditEvent } from './firestoreAuditService';
import { buildInventoryVariantKey, truncateField } from './phase6Validation';

export interface InventoryItemRecord {
  variantKey: string;
  productId: string;
  productName: string;
  sku: string;
  availableQuantity: number;
  lowStockThreshold: number;
  lastOrderId?: string;
  lastAdjustmentReason?: string;
  updatedAtIso?: string;
}

export interface LiveCatalogSnapshot {
  seeded: boolean;
  products: Product[];
  inventoryByProductId: Record<string, InventoryItemRecord>;
}

function deriveAvailability(quantity: number, lowStockThreshold: number): ProductAvailability {
  if (quantity <= 0) return 'out-of-stock';
  if (quantity <= lowStockThreshold) return 'low-stock';
  return 'in-stock';
}

export async function fetchLiveCatalogSnapshot(): Promise<LiveCatalogSnapshot> {
  try {
    const [productsSnap, inventorySnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(50))),
      getDocs(query(collection(db, 'inventory'), limit(100))),
    ]);

    const productOverrides = new Map<string, Record<string, unknown>>();
    for (const docSnap of productsSnap.docs) {
      productOverrides.set(docSnap.id, docSnap.data());
    }

    const inventoryByProductId: Record<string, InventoryItemRecord> = {};
    for (const docSnap of inventorySnap.docs) {
      const data = docSnap.data();
      const ts = data.updatedAt as Timestamp | undefined;
      const productId = String(data.productId ?? docSnap.id);
      inventoryByProductId[productId] = {
        variantKey: docSnap.id,
        productId,
        productName: String(data.productName ?? ''),
        sku: String(data.sku ?? ''),
        availableQuantity: Number(data.availableQuantity ?? 0),
        lowStockThreshold: Number(data.lowStockThreshold ?? 2),
        lastOrderId: typeof data.lastOrderId === 'string' ? data.lastOrderId : undefined,
        lastAdjustmentReason:
          typeof data.lastAdjustmentReason === 'string' ? data.lastAdjustmentReason : undefined,
        updatedAtIso: ts && typeof ts.toDate === 'function' ? ts.toDate().toISOString() : undefined,
      };
    }

    const mergedProducts: Product[] = FEATURED_PRODUCTS.map((base) => {
      const override = productOverrides.get(base.id);
      const inv = inventoryByProductId[base.id];
      const nextAvailability: ProductAvailability = inv
        ? deriveAvailability(inv.availableQuantity, inv.lowStockThreshold)
        : override &&
            (override.availability === 'in-stock' ||
              override.availability === 'low-stock' ||
              override.availability === 'out-of-stock')
          ? override.availability
          : base.availability;

      const nextMaxQuantity = inv
        ? Math.max(0, Math.min(base.maxQuantity, inv.availableQuantity))
        : typeof override?.maxQuantity === 'number'
          ? override.maxQuantity
          : base.maxQuantity;

      return {
        ...base,
        price: typeof override?.price === 'number' && override.price > 0 ? override.price : base.price,
        availability: nextAvailability,
        maxQuantity: nextMaxQuantity > 0 ? nextMaxQuantity : base.maxQuantity,
      };
    });

    return {
      seeded: productsSnap.size > 0 || inventorySnap.size > 0,
      products: mergedProducts,
      inventoryByProductId,
    };
  } catch (error) {
    console.warn('Using bundled storefront catalog snapshot:', error);
    return {
      seeded: false,
      products: FEATURED_PRODUCTS,
      inventoryByProductId: {},
    };
  }
}

export async function listInventoryRecords(): Promise<InventoryItemRecord[]> {
  const path = 'inventory';
  try {
    const snap = await getDocs(query(collection(db, 'inventory'), limit(100)));
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = data.updatedAt as Timestamp | undefined;
      return {
        variantKey: docSnap.id,
        productId: String(data.productId ?? docSnap.id),
        productName: String(data.productName ?? ''),
        sku: String(data.sku ?? ''),
        availableQuantity: Number(data.availableQuantity ?? 0),
        lowStockThreshold: Number(data.lowStockThreshold ?? 2),
        lastOrderId: typeof data.lastOrderId === 'string' ? data.lastOrderId : undefined,
        lastAdjustmentReason:
          typeof data.lastAdjustmentReason === 'string' ? data.lastAdjustmentReason : undefined,
        updatedAtIso: ts && typeof ts.toDate === 'function' ? ts.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Explicit admin-only catalog and inventory seeding (4 products + 4 inventory records = 8 docs total).
 * Never invoked automatically on mount to preserve Firestore quota hygiene.
 */
export async function seedInitialCatalogAndInventory(actor: {
  uid: string;
  email: string;
}): Promise<{ createdProducts: number; createdInventory: number }> {
  let createdProducts = 0;
  let createdInventory = 0;

  for (const product of FEATURED_PRODUCTS) {
    const productRef = doc(db, 'products', product.id);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
      const path = `products/${product.id}`;
      try {
        await setDoc(productRef, {
          id: product.id,
          slug: product.slug,
          name: truncateField(product.name, 160),
          category: truncateField(product.category, 80),
          crystalType: truncateField(product.crystalType, 160),
          price: product.price,
          originalPrice: product.originalPrice,
          currency: product.currency,
          currencyCode: product.currencyCode,
          availability: product.availability,
          maxQuantity: product.maxQuantity,
          image: truncateField(product.image, 500),
          imageAlt: truncateField(product.imageAlt, 300),
          description: truncateField(product.description, 1200),
          overview: truncateField(product.overview, 2000),
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdProducts += 1;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const variantKey = buildInventoryVariantKey(product.id);
    const invRef = doc(db, 'inventory', variantKey);
    const invSnap = await getDoc(invRef);
    if (!invSnap.exists()) {
      const invPath = `inventory/${variantKey}`;
      try {
        await setDoc(invRef, {
          variantKey,
          productId: product.id,
          productName: truncateField(product.name, 160),
          sku: `SR-${product.id.toUpperCase()}`,
          availableQuantity: product.maxQuantity,
          lowStockThreshold: 2,
          lastAdjustmentReason: 'Initial atelier catalog stock seed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createdInventory += 1;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, invPath);
      }
    }
  }

  await recordAuditEvent({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'CATALOG_SEEDED',
    targetCollection: 'products',
    targetId: 'featured_catalog',
    summary: `Seeded ${createdProducts} product records and ${createdInventory} inventory records.`,
  });

  return { createdProducts, createdInventory };
}

export async function adjustInventoryQuantity(input: {
  variantKey: string;
  productId: string;
  availableQuantity: number;
  lowStockThreshold: number;
  reason: string;
  actor: { uid: string; email: string };
}): Promise<void> {
  const safeQuantity = Math.max(0, Math.min(10000, Math.floor(input.availableQuantity)));
  const safeThreshold = Math.max(0, Math.min(1000, Math.floor(input.lowStockThreshold)));
  const reason = truncateField(input.reason || 'Atelier stock count update', 240);
  const invPath = `inventory/${input.variantKey}`;

  try {
    await updateDoc(doc(db, 'inventory', input.variantKey), {
      availableQuantity: safeQuantity,
      lowStockThreshold: safeThreshold,
      lastAdjustmentReason: reason,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, invPath);
  }

  const productRef = doc(db, 'products', input.productId);
  try {
    const prodSnap = await getDoc(productRef);
    if (prodSnap.exists()) {
      await updateDoc(productRef, {
        availability: deriveAvailability(safeQuantity, safeThreshold),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${input.productId}`);
  }

  await recordAuditEvent({
    actorUid: input.actor.uid,
    actorEmail: input.actor.email,
    action: 'INVENTORY_ADJUSTED',
    targetCollection: 'inventory',
    targetId: input.variantKey,
    summary: `Adjusted stock to ${safeQuantity} units (low threshold ${safeThreshold}): ${reason}`,
  });
}

export async function fetchBoundedProductsCount(): Promise<number> {
  const snap = await getDocs(query(collection(db, 'products'), limit(50)));
  return snap.size;
}
