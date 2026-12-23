import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildInitialUserProfilePayload,
  generateSafeRecordId,
  isBootstrappedAdminEmail,
  truncateField,
  validateProfileUpdateInput,
  validateSavedAddressInput,
  type SavedAddressInput,
} from './phase6Validation';

export interface UserProfileRecord {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  photoUrl: string;
  role: 'customer' | 'admin';
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface SavedAddressRecord {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  mobile: string;
  pinCode: string;
  houseBuilding: string;
  streetLocality: string;
  landmark: string;
  city: string;
  state: string;
  country: string;
  isDefault: boolean;
  createdAtIso?: string;
  updatedAtIso?: string;
}

function timestampToIso(value: unknown): string | undefined {
  if (value && typeof value === 'object' && 'toDate' in value) {
    return (value as Timestamp).toDate().toISOString();
  }
  return undefined;
}

export async function checkIsUserAdmin(user: User): Promise<boolean> {
  if (isBootstrappedAdminEmail(user.email, user.emailVerified)) {
    return true;
  }
  if (!user.emailVerified) {
    return false;
  }

  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    // Permission denied simply means user is not an admin
    const message = error instanceof Error ? error.message.toLowerCase() : '';
    if (message.includes('permission') || message.includes('insufficient')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

const inFlightEnsureProfile = new Map<string, Promise<UserProfileRecord>>();

function mapUserProfileDoc(uid: string, user: User, data: Record<string, unknown>): UserProfileRecord {
  return {
    uid: String(data.uid ?? uid),
    email: String(data.email ?? user.email ?? ''),
    fullName: String(data.fullName ?? user.displayName ?? 'Valued Guest'),
    phone: String(data.phone ?? ''),
    photoUrl: String(data.photoUrl ?? user.photoURL ?? ''),
    role: data.role === 'admin' ? 'admin' : 'customer',
    createdAtIso: timestampToIso(data.createdAt),
    updatedAtIso: timestampToIso(data.updatedAt),
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const existingPromise = inFlightEnsureProfile.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  const task = (async (): Promise<UserProfileRecord> => {
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        return mapUserProfileDoc(user.uid, user, existingSnap.data());
      }

      const payload = buildInitialUserProfilePayload({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      });

      return await runTransaction(db, async (tx) => {
        const txSnap = await tx.get(ref);
        if (txSnap.exists()) {
          return mapUserProfileDoc(user.uid, user, txSnap.data());
        }

        tx.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const nowIso = new Date().toISOString();
        return {
          ...payload,
          createdAtIso: nowIso,
          updatedAtIso: nowIso,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      inFlightEnsureProfile.delete(user.uid);
    }
  })();

  inFlightEnsureProfile.set(user.uid, task);
  return task;
}

export async function updateUserProfile(
  uid: string,
  input: { fullName: string; phone: string; photoUrl?: string },
): Promise<{ ok: boolean; error?: string }> {
  const check = validateProfileUpdateInput({
    fullName: input.fullName,
    phone: input.phone,
  });
  if (!check.valid || !check.sanitized) {
    return { ok: false, error: check.error };
  }

  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: check.sanitized.fullName,
      phone: check.sanitized.phone,
      ...(input.photoUrl !== undefined
        ? { photoUrl: truncateField(input.photoUrl, 500) }
        : {}),
      updatedAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listSavedAddresses(uid: string): Promise<SavedAddressRecord[]> {
  const path = `users/${uid}/addresses`;
  try {
    const q = query(
      collection(db, 'users', uid, 'addresses'),
      orderBy('updatedAt', 'desc'),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: String(data.userId ?? uid),
        label: String(data.label ?? 'Home'),
        fullName: String(data.fullName ?? ''),
        mobile: String(data.mobile ?? ''),
        pinCode: String(data.pinCode ?? ''),
        houseBuilding: String(data.houseBuilding ?? ''),
        streetLocality: String(data.streetLocality ?? ''),
        landmark: String(data.landmark ?? ''),
        city: String(data.city ?? ''),
        state: String(data.state ?? ''),
        country: String(data.country ?? 'India'),
        isDefault: Boolean(data.isDefault),
        createdAtIso: timestampToIso(data.createdAt),
        updatedAtIso: timestampToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserAddress(
  uid: string,
  input: SavedAddressInput,
  existingAddresses: readonly SavedAddressRecord[],
): Promise<{ ok: boolean; addressId?: string; error?: string }> {
  const check = validateSavedAddressInput(input);
  if (!check.valid || !check.sanitized) {
    return { ok: false, error: check.error };
  }

  const isUpdate = Boolean(input.id && existingAddresses.some((addr) => addr.id === input.id));
  const addressId = isUpdate ? input.id! : generateSafeRecordId('addr');
  const shouldBeDefault = check.sanitized.isDefault || existingAddresses.length === 0;
  const path = `users/${uid}/addresses/${addressId}`;

  try {
    const batch = writeBatch(db);

    if (shouldBeDefault) {
      for (const sibling of existingAddresses) {
        if (sibling.id !== addressId && sibling.isDefault) {
          batch.update(doc(db, 'users', uid, 'addresses', sibling.id), {
            isDefault: false,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    const addrRef = doc(db, 'users', uid, 'addresses', addressId);
    if (isUpdate) {
      batch.update(addrRef, {
        ...check.sanitized,
        isDefault: shouldBeDefault,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(addrRef, {
        id: addressId,
        userId: uid,
        ...check.sanitized,
        isDefault: shouldBeDefault,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { ok: true, addressId };
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserAddress(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
