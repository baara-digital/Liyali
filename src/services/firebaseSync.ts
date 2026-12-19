import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../firebaseConfig.js';
import {
  buildCloudProgressPayload,
  type CloudProgressPayload,
  mergePlayerStates,
} from '../game/cloudSyncLogic';
import type { PlayerState } from '../game/engine';

export interface CloudAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  providerId: string;
}

export type CloudSyncStatus = 'unconfigured' | 'signed_out' | 'syncing' | 'synced' | 'error';

function mapUser(user: User): CloudAuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    providerId: user.providerData[0]?.providerId ?? 'password',
  };
}

export function isCloudSyncConfigured(): boolean {
  return isFirebaseConfigured() && Boolean(auth && db);
}

export function formatFirebaseError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Fenêtre de connexion fermée avant la validation.';
    case 'auth/cancelled-popup-request':
      return 'Une autre tentative de connexion est déjà en cours.';
    case 'auth/popup-blocked':
      return 'Le navigateur a bloqué la fenêtre Google. Autorise les fenêtres pop-up ou utilise la connexion par email.';
    case 'auth/unauthorized-domain':
      return 'Ce domaine n’est pas encore autorisé dans la console Firebase (Authentication → Settings → Authorized domains).';
    case 'auth/invalid-email':
      return 'Adresse email invalide.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cet email. Essaie plutôt de te connecter.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Patiente un instant avant de réessayer.';
    case 'auth/network-request-failed':
      return 'Connexion réseau impossible. Vérifie ton accès internet.';
    case 'permission-denied':
      return 'Accès Firestore refusé. Vérifie que les règles de firestore.rules sont bien publiées dans Firebase.';
    default: {
      const msg = (err as { message?: string })?.message;
      if (typeof msg === 'string' && msg.trim().length > 0 && msg.length < 180) {
        return msg.trim();
      }
      return 'Une erreur est survenue lors de la synchronisation cloud.';
    }
  }
}

export function subscribeCloudAuth(
  callback: (user: CloudAuthUser | null) => void
): () => void {
  if (!isCloudSyncConfigured() || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (firebaseUser) => {
    callback(firebaseUser ? mapUser(firebaseUser) : null);
  });
}

export async function signInWithGoogleCloud(): Promise<CloudAuthUser> {
  if (!auth || !googleProvider) {
    throw new Error('Firebase n’est pas encore configuré dans src/firebaseConfig.js.');
  }
  const cred = await signInWithPopup(auth, googleProvider);
  return mapUser(cred.user);
}

export async function signInWithEmailCloud(
  email: string,
  password: string
): Promise<CloudAuthUser> {
  if (!auth) {
    throw new Error('Firebase n’est pas encore configuré dans src/firebaseConfig.js.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return mapUser(cred.user);
}

export async function signUpWithEmailCloud(
  email: string,
  password: string
): Promise<CloudAuthUser> {
  if (!auth) {
    throw new Error('Firebase n’est pas encore configuré dans src/firebaseConfig.js.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  return mapUser(cred.user);
}

export async function sendPasswordResetCloud(email: string): Promise<void> {
  if (!auth) {
    throw new Error('Firebase n’est pas encore configuré dans src/firebaseConfig.js.');
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutCloud(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

function getUserProgressDocRef(uid: string) {
  if (!db) {
    throw new Error('Firestore n’est pas initialisé.');
  }
  return doc(db, 'users', uid, 'progress', 'main');
}

export async function loadRemoteProgress(
  uid: string
): Promise<Partial<CloudProgressPayload> | null> {
  const ref = getUserProgressDocRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as Partial<CloudProgressPayload>;
}

export async function saveRemoteProgress(uid: string, state: PlayerState): Promise<number> {
  const ref = getUserProgressDocRef(uid);
  const now = Date.now();
  const payload = buildCloudProgressPayload(state, now);
  await setDoc(
    ref,
    {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return now;
}

/**
 * Called right after sign-in: fetches the user's cloud backup (if any),
 * losslessly merges it with localStorage progress, and writes the merged
 * save back to Firestore so both devices stay in sync.
 */
export async function syncLocalWithCloudOnSignIn(
  uid: string,
  localState: PlayerState
): Promise<{ mergedState: PlayerState; hadRemote: boolean; syncedAt: number }> {
  const remote = await loadRemoteProgress(uid);
  const mergedState = mergePlayerStates(localState, remote);
  const syncedAt = await saveRemoteProgress(uid, mergedState);
  return {
    mergedState,
    hadRemote: Boolean(remote),
    syncedAt,
  };
}
