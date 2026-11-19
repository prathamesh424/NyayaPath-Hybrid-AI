// Cloud Firestore Integration for NyayaPath Hybrid AI
// Provides opt-in, consent-controlled case persistence with client-side privacy controls
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  Firestore,
} from 'firebase/firestore';
import { getFirebaseApp, isFirebaseConfigured } from './config';
import { LegalActionPlan } from '@/types';

let dbInstance: Firestore | null = null;
let firestoreWarned = false;

export function getFirestoreDb(): Firestore | null {
  if (typeof window === 'undefined') return null;
  if (!isFirebaseConfigured()) return null;

  // Cloud Firestore is optional per hackathon guidelines.
  // To avoid "@firebase/firestore: Database (default) not found" when Firestore hasn't been created in Firebase Console,
  // require NEXT_PUBLIC_FIREBASE_ENABLE_FIRESTORE=true.
  const isEnabled = process.env.NEXT_PUBLIC_FIREBASE_ENABLE_FIRESTORE === 'true';
  if (!isEnabled) {
    if (!firestoreWarned && process.env.NODE_ENV !== 'production') {
      console.info('[NyayaPath Firestore] Cloud Firestore sync is optional/dormant. Cases are safely stored in Case Vault. (Set NEXT_PUBLIC_FIREBASE_ENABLE_FIRESTORE=true after clicking "Create database" in Firebase Console to enable Firestore).');
      firestoreWarned = true;
    }
    return null;
  }

  try {
    if (!dbInstance) {
      const app = getFirebaseApp();
      dbInstance = getFirestore(app);
    }
    return dbInstance;
  } catch (err) {
    console.warn('[Firestore] Failed to initialize Firestore:', err);
    return null;
  }
}

export interface StoredCaseRecord {
  id: string;
  topic: string;
  category: string;
  language: string;
  userSpeechOriginal: string;
  plan: LegalActionPlan;
  inferenceSource: 'on_device' | 'in_cloud';
  userConsentedToCloud: boolean;
  createdAt: string;
}

/**
 * Save case plan to Firestore ONLY when explicit user consent is given
 */
export async function saveConsentCaseToFirestore(record: StoredCaseRecord): Promise<boolean> {
  const db = getFirestoreDb();
  if (!db || !record.userConsentedToCloud) {
    // If user has not consented or Firestore is unconfigured, store solely in localStorage
    return false;
  }

  try {
    const col = collection(db, 'cases');
    const caseDoc = doc(col, record.id);
    await setDoc(caseDoc, {
      ...record,
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (err) {
    console.warn('[Firestore] Error saving consented case:', err);
    return false;
  }
}

/**
 * Fetch recent consented cases from Firestore
 */
export async function fetchRecentFirestoreCases(maxCount = 10): Promise<StoredCaseRecord[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  try {
    const col = collection(db, 'cases');
    const q = query(col, orderBy('createdAt', 'desc'), limit(maxCount));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(d => d.data() as StoredCaseRecord);
  } catch (err) {
    console.warn('[Firestore] Error fetching recent cases:', err);
    return [];
  }
}
