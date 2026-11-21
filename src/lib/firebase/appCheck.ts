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
    const isExplicitlyDisabled = process.env.NEXT_PUBLIC_FIREBASE_DISABLE_APPCHECK === 'true';

    // Only activate App Check when a valid reCAPTCHA v3 site key is configured
    // and App Check has not been explicitly disabled.
    if (isExplicitlyDisabled || !recaptchaKey) {
      return null;
    }

    // In local development with a live reCAPTCHA key, allow registering a debug token
    const debugToken = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN;
    if (debugToken || process.env.NODE_ENV !== 'production') {
      if (typeof self !== 'undefined') {
        (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken || true;
      }
    }

    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaKey),
      isTokenAutoRefreshEnabled: true,
    });

    return appCheckInstance;
  } catch (err) {
    console.warn('[NyayaPath AppCheck] App Check initialization skipped:', err);
    return null;
  }
}
