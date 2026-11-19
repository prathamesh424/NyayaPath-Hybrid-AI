// Firebase App Check Integration for NyayaPath Hybrid AI
// Protects backend endpoints and cloud inference requests from abusive traffic
import { initializeAppCheck, ReCaptchaV3Provider, AppCheck } from 'firebase/app-check';
import { getFirebaseApp } from './config';

let appCheckInstance: AppCheck | null = null;

export function initAppCheck(): AppCheck | null {
  if (typeof window === 'undefined') return null;
  if (appCheckInstance) return appCheckInstance;

  try {
    const app = getFirebaseApp();
    const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;
    const debugToken = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN;
    const isExplicitlyDisabled = process.env.NEXT_PUBLIC_FIREBASE_DISABLE_APPCHECK === 'true';

    if (isExplicitlyDisabled) {
      console.info('[NyayaPath AppCheck] App Check is disabled via NEXT_PUBLIC_FIREBASE_DISABLE_APPCHECK=true.');
      return null;
    }

    if (recaptchaKey) {
      appCheckInstance = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      });
      return appCheckInstance;
    }

    // In local development or when a debug token is configured:
    // Firebase supports using the official Debug Provider. Setting self.FIREBASE_APPCHECK_DEBUG_TOKEN
    // will log a debug token to the browser console (F12) to be added in Firebase Console > App Check > Manage debug tokens.
    if (debugToken || process.env.NODE_ENV !== 'production') {
      if (typeof self !== 'undefined') {
        (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken || true;
      }

      // Use Google's standard web debug provider test key
      appCheckInstance = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider('6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'),
        isTokenAutoRefreshEnabled: true,
      });

      return appCheckInstance;
    }

    return null;
  } catch (err) {
    console.warn('[NyayaPath AppCheck] App Check initialization skipped:', err);
    return null;
  }
}
