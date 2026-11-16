// Firebase App Check Integration for NyayaPath Hybrid AI
// Protects backend endpoints and cloud inference requests from abusive traffic
import { initializeAppCheck, ReCaptchaV3Provider, CustomProvider, AppCheck } from 'firebase/app-check';
import { getFirebaseApp } from './config';

let appCheckInstance: AppCheck | null = null;

export function initAppCheck(): AppCheck | null {
  if (typeof window === 'undefined') return null;
  if (appCheckInstance) return appCheckInstance;

  try {
    const app = getFirebaseApp();
    const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;

    if (recaptchaKey) {
      appCheckInstance = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      });
    } else {
      // In development / local testing environments without live reCAPTCHA keys,
      // configure a development custom provider to allow safe hybrid prototyping.
      appCheckInstance = initializeAppCheck(app, {
        provider: new CustomProvider({
          getToken: async () => ({
            token: `debug-token-${Date.now()}`,
            expireTimeMillis: Date.now() + 3600 * 1000,
          }),
        }),
        isTokenAutoRefreshEnabled: true,
      });
    }

    return appCheckInstance;
  } catch (err) {
    console.warn('[NyayaPath AppCheck] App Check initialization skipped:', err);
    return null;
  }
}
