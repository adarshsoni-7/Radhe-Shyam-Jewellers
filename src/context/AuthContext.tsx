import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  checkIsUserAdmin,
  ensureUserProfile,
  type UserProfileRecord,
} from '../services/firestoreUserService';

export interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfileRecord | null;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const inFlightHydrationRef = useRef<{ uid: string; promise: Promise<void> } | null>(null);

  const hydrateUserAccount = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      inFlightHydrationRef.current = null;
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    if (inFlightHydrationRef.current?.uid === firebaseUser.uid) {
      await inFlightHydrationRef.current.promise;
      return;
    }

    const promise = (async () => {
      try {
        const [ensuredProfile, adminFlag] = await Promise.all([
          ensureUserProfile(firebaseUser),
          checkIsUserAdmin(firebaseUser),
        ]);
        if (auth.currentUser?.uid === firebaseUser.uid) {
          setProfile(ensuredProfile);
          setIsAdmin(adminFlag);
          setAuthError(null);
        }
      } catch (error) {
        console.error('Account hydration error:', error);
        if (auth.currentUser?.uid === firebaseUser.uid) {
          setProfile(null);
          setIsAdmin(false);
          setAuthError(
            'We could not finish syncing your account profile. Please try signing in again.',
          );
        }
      } finally {
        if (inFlightHydrationRef.current?.uid === firebaseUser.uid) {
          inFlightHydrationRef.current = null;
        }
      }
    })();

    inFlightHydrationRef.current = { uid: firebaseUser.uid, promise };
    await promise;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void hydrateUserAccount(nextUser);
    });

    return unsubscribe;
  }, [hydrateUserAccount]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const result = await signInWithPopup(auth, provider);
      await hydrateUserAccount(result.user);
      return result.user;
    } catch (error) {
      const firebaseError = error as { code?: string; message?: string };
      if (
        firebaseError.code === 'auth/popup-closed-by-user' ||
        firebaseError.code === 'auth/cancelled-popup-request'
      ) {
        setAuthError('Sign-in window was closed before completing. Please try again whenever ready.');
      } else if (firebaseError.code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in window. Please allow pop-ups and try again.');
      } else {
        setAuthError(firebaseError.message ?? 'Unable to sign in with Google right now.');
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [hydrateUserAccount]);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to sign out right now. Please try again.',
      );
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await hydrateUserAccount(auth.currentUser);
  }, [hydrateUserAccount]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      user,
      profile,
      isAdmin,
      authLoading,
      authError,
      signInWithGoogle,
      signOutUser,
      refreshProfile,
      clearAuthError,
    }),
    [
      authReady,
      user,
      profile,
      isAdmin,
      authLoading,
      authError,
      signInWithGoogle,
      signOutUser,
      refreshProfile,
      clearAuthError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
