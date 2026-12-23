import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { auth as sharedAuth } from '../lib/firebase';
import {
  buildGmailRawMessage,
  buildWelcomeInvitation,
  type WelcomeInvitation,
} from './invitationEmail';

export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';
const GMAIL_SEND_ENDPOINT = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';

export interface GmailSession {
  userEmail: string | null;
  displayName: string | null;
  hasAccessToken: boolean;
}

export interface GmailSendResult {
  messageId: string;
  threadId?: string;
  recipient: string;
  sentAt: string;
}

export class GmailAuthError extends Error {
  code: 'REAUTH_REQUIRED' | 'TOKEN_EXPIRED' | 'POPUP_CLOSED' | 'SEND_FAILED';

  constructor(
    code: 'REAUTH_REQUIRED' | 'TOKEN_EXPIRED' | 'POPUP_CLOSED' | 'SEND_FAILED',
    message: string,
  ) {
    super(message);
    this.name = 'GmailAuthError';
    this.code = code;
  }
}

/**
 * OAuth access token is kept strictly in memory (never persisted to localStorage,
 * sessionStorage, or cookies).
 */
let cachedAccessToken: string | null = null;

function getFirebaseAuth(): Auth {
  return sharedAuth;
}

function buildSession(user: User | null): GmailSession {
  return {
    userEmail: user?.email ?? null,
    displayName: user?.displayName ?? null,
    hasAccessToken: Boolean(user && cachedAccessToken),
  };
}

export function getGmailSession(): GmailSession {
  const auth = getFirebaseAuth();
  return buildSession(auth.currentUser);
}

export function subscribeGmailAuth(listener: (session: GmailSession) => void): () => void {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedAccessToken = null;
    }
    listener(buildSession(user));
  });
}

export async function signInWithGmail(): Promise<GmailSession> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.addScope(GMAIL_SEND_SCOPE);
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken ?? null;

    if (!accessToken) {
      throw new GmailAuthError(
        'REAUTH_REQUIRED',
        'Google sign-in completed, but Gmail sending permission was not returned. Please sign in again and allow Gmail access.',
      );
    }

    cachedAccessToken = accessToken;
    return buildSession(result.user);
  } catch (error) {
    if (error instanceof GmailAuthError) {
      throw error;
    }
    const firebaseError = error as { code?: string; message?: string };
    if (
      firebaseError.code === 'auth/popup-closed-by-user' ||
      firebaseError.code === 'auth/cancelled-popup-request'
    ) {
      throw new GmailAuthError(
        'POPUP_CLOSED',
        'Sign-in was closed before finishing. Click "Sign in with Google" whenever you are ready to send.',
      );
    }
    if (firebaseError.code === 'auth/popup-blocked') {
      throw new GmailAuthError(
        'POPUP_CLOSED',
        'Your browser blocked the Google sign-in window. Please allow pop-ups for this site and try again.',
      );
    }
    throw new GmailAuthError(
      'REAUTH_REQUIRED',
      firebaseError.message ?? 'Unable to connect your Google account right now. Please try again.',
    );
  }
}

export async function signOutGmail(): Promise<void> {
  cachedAccessToken = null;
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export async function sendWelcomeInvitationViaGmail(
  recipientEmail: string,
): Promise<{ invitation: WelcomeInvitation; delivery: GmailSendResult }> {
  const invitation = buildWelcomeInvitation(recipientEmail);

  if (!cachedAccessToken) {
    throw new GmailAuthError(
      'REAUTH_REQUIRED',
      'Please sign in with Google to authorize sending this welcome invitation via Gmail.',
    );
  }

  const raw = buildGmailRawMessage(invitation);
  const response = await fetch(GMAIL_SEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cachedAccessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (response.status === 401) {
    cachedAccessToken = null;
    throw new GmailAuthError(
      'TOKEN_EXPIRED',
      'Your Gmail session expired. Please sign in with Google again to send the invitation.',
    );
  }

  if (!response.ok) {
    let detail = 'Gmail could not send this message right now.';
    try {
      const payload = (await response.json()) as { error?: { message?: string } };
      if (payload.error?.message) {
        detail = payload.error.message;
      }
    } catch {
      // Ignore JSON parsing failure and keep plain fallback message
    }
    throw new GmailAuthError('SEND_FAILED', detail);
  }

  const data = (await response.json()) as { id?: string; threadId?: string };

  return {
    invitation,
    delivery: {
      messageId: data.id ?? 'sent',
      threadId: data.threadId,
      recipient: invitation.to,
      sentAt: new Date().toISOString(),
    },
  };
}
