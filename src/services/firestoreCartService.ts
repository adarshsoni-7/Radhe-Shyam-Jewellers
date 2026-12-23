import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import type { Product } from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { buildLineItemId, type CartLineItem } from './cartService';
import { toFirestoreCartDocId, truncateField } from './phase6Validation';

export async function fetchUserCartItems(
  uid: string,
  catalog: readonly Product[],
): Promise<CartLineItem[]> {
  const path = `users/${uid}/cart`;
  try {
    const q = query(collection(db, 'users', uid, 'cart'), limit(20));
    const snap = await getDocs(q);
    const results: CartLineItem[] = [];

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const productId = String(data.productId ?? '');
      const catalogProduct = catalog.find((p) => p.id === productId);
      if (!catalogProduct || catalogProduct.availability === 'out-of-stock') {
        continue;
      }

      const rawVariants = Array.isArray(data.selectedVariants) ? data.selectedVariants : [];
      const selectedVariants = rawVariants
        .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
        .map((entry) => ({
          groupId: String(entry.groupId ?? ''),
          groupName: String(entry.groupName ?? ''),
          optionId: String(entry.optionId ?? ''),
          optionLabel: String(entry.optionLabel ?? ''),
        }))
        .filter((entry) => entry.groupId && entry.optionId);

      const lineId = buildLineItemId(catalogProduct.id, selectedVariants);
      const quantity = Math.max(
        1,
        Math.min(catalogProduct.maxQuantity, Math.floor(Number(data.quantity ?? 1))),
      );

      results.push({
        lineId,
        productId: catalogProduct.id,
        productSlug: catalogProduct.slug,
        productName: catalogProduct.name,
        crystalType: catalogProduct.crystalType,
        productImage: catalogProduct.images[0]?.src ?? catalogProduct.image,
        selectedVariants,
        unitPrice: Number(data.unitPrice ?? catalogProduct.price),
        currency: catalogProduct.currency,
        quantity,
        maxQuantity: catalogProduct.maxQuantity,
      });
    }

    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const cartSyncQueues = new Map<string, Promise<void>>();

export async function syncUserCartToFirestore(
  uid: string,
  items: readonly CartLineItem[],
): Promise<void> {
  const previous = cartSyncQueues.get(uid) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      const path = `users/${uid}/cart`;
      try {
        const existingSnap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(30)));
        const existingIds = new Set(existingSnap.docs.map((docSnap) => docSnap.id));
        const desiredByDocId = new Map<string, CartLineItem>();

        for (const item of items) {
          const safeDocId = toFirestoreCartDocId(item.lineId);
          desiredByDocId.set(safeDocId, item);
        }

        const batch = writeBatch(db);
        let opsCount = 0;

        for (const oldDocId of existingIds) {
          if (!desiredByDocId.has(oldDocId)) {
            batch.delete(doc(db, 'users', uid, 'cart', oldDocId));
            opsCount += 1;
          }
        }

        for (const [docId, item] of desiredByDocId.entries()) {
          const ref = doc(db, 'users', uid, 'cart', docId);
          if (existingIds.has(docId)) {
            batch.update(ref, {
              selectedVariants: [...item.selectedVariants],
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              maxQuantity: item.maxQuantity,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(ref, {
              lineId: docId,
              userId: uid,
              productId: item.productId,
              productSlug: truncateField(item.productSlug, 160),
              productName: truncateField(item.productName, 160),
              crystalType: truncateField(item.crystalType, 160),
              productImage: truncateField(item.productImage, 500),
              selectedVariants: [...item.selectedVariants],
              unitPrice: item.unitPrice,
              currency: truncateField(item.currency, 8),
              quantity: item.quantity,
              maxQuantity: item.maxQuantity,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          opsCount += 1;
        }

        if (opsCount > 0) {
          await batch.commit();
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    });

  cartSyncQueues.set(uid, next);
  try {
    await next;
  } finally {
    if (cartSyncQueues.get(uid) === next) {
      cartSyncQueues.delete(uid);
    }
  }
}

export async function clearUserCartInFirestore(uid: string): Promise<void> {
  await syncUserCartToFirestore(uid, []);
}
