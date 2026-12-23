import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { generateSafeRecordId, truncateField } from './phase6Validation';

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAtIso: string;
}

export async function recordAuditEvent(input: {
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const logId = generateSafeRecordId('audit');
  const path = `auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: truncateField(input.actorUid, 128),
      actorEmail: truncateField(input.actorEmail, 254),
      action: truncateField(input.action, 80),
      targetCollection: truncateField(input.targetCollection, 64),
      targetId: truncateField(input.targetId, 128),
      summary: truncateField(input.summary, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Log structured error without crashing primary customer flow if audit fails
    console.error('Audit log write failed:', path, error);
  }
}

export async function listRecentAuditLogs(maxResults = 30): Promise<AuditLogEntry[]> {
  const path = 'auditLogs';
  try {
    const q = query(
      collection(db, 'auditLogs'),
      orderBy('createdAt', 'desc'),
      limit(Math.min(maxResults, 50)),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: docSnap.id,
        actorUid: String(data.actorUid ?? ''),
        actorEmail: String(data.actorEmail ?? ''),
        action: String(data.action ?? ''),
        targetCollection: String(data.targetCollection ?? ''),
        targetId: String(data.targetId ?? ''),
        summary: String(data.summary ?? ''),
        createdAtIso: ts && typeof ts.toDate === 'function' ? ts.toDate().toISOString() : '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
