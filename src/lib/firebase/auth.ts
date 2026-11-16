// Firebase Authentication for NyayaPath Hybrid AI
// Supports Anonymous Sign-in for immediate privacy-first citizen access
import { getAuth, signInAnonymously, onAuthStateChanged, User, Auth } from 'firebase/auth';
import { getFirebaseApp, isFirebaseConfigured } from './config';

let authInstance: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  if (typeof window === 'undefined') return null;
  if (!isFirebaseConfigured()) return null;

  try {
    if (!authInstance) {
      const app = getFirebaseApp();
      authInstance = getAuth(app);
    }
    return authInstance;
  } catch (err) {
    console.warn('[FirebaseAuth] Auth initialization skipped:', err);
    return null;
  }
}

export async function ensureAnonymousSession(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth) return null;

  if (auth.currentUser) return auth.currentUser;

  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err) {
    console.warn('[FirebaseAuth] Anonymous sign-in skipped:', err);
    return null;
  }
}
