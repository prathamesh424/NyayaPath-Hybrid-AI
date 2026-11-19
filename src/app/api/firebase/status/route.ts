import { NextResponse } from 'next/server';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAI, GoogleAIBackend, getGenerativeModel, InferenceMode } from 'firebase/ai';

export const dynamic = 'force-dynamic';

export async function GET() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '';
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '';
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '';
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '';

  const isConfigured = Boolean(apiKey && projectId && !apiKey.includes('DemoKey'));

  if (!isConfigured) {
    return NextResponse.json({
      configured: false,
      status: 'missing_keys',
      message: 'Firebase configuration is incomplete in .env.local',
    });
  }

  const activationUrl = `https://console.firebase.google.com/project/${projectId}/ailogic/`;

  try {
    const firebaseConfig = {
      apiKey,
      authDomain,
      projectId,
      appId,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    };

    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const model = getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: {
        model: 'gemini-2.5-flash',
      },
    });

    // Probe the AI Logic cloud service
    let cloudAIStatus: 'ready' | 'pending_activation' | 'app_check_enforced' | 'error' = 'ready';
    let errorMessage = '';

    try {
      await model.generateContent('ping');
    } catch (err: any) {
      errorMessage = err?.message || String(err);
      if (
        errorMessage.includes('firebasevertexai.googleapis.com') &&
        (errorMessage.includes('api-not-enabled') || errorMessage.includes('Get started'))
      ) {
        cloudAIStatus = 'pending_activation';
      } else if (
        errorMessage.includes('App Check token is invalid') ||
        errorMessage.includes('401')
      ) {
        cloudAIStatus = 'app_check_enforced';
      } else {
        cloudAIStatus = 'error';
      }
    }

    const appCheckUrl = `https://console.firebase.google.com/project/${projectId}/appcheck/apis`;

    return NextResponse.json({
      configured: true,
      projectId,
      appId: appId.slice(0, 15) + '...',
      cloudAIStatus,
      activationUrl,
      appCheckUrl,
      message:
        cloudAIStatus === 'ready'
          ? 'Firebase AI Logic is fully operational for both on-device and cloud hybrid inference!'
          : cloudAIStatus === 'pending_activation'
          ? 'Firebase AI API requires 1-click enablement in Firebase Console.'
          : cloudAIStatus === 'app_check_enforced'
          ? 'App Check is enforced for Vertex AI. For local testing, switch to "Unenforced" under App Check > APIs, or add your debug token.'
          : errorMessage,
    });
  } catch (err: any) {
    return NextResponse.json({
      configured: true,
      projectId,
      cloudAIStatus: 'error',
      activationUrl,
      message: err?.message || 'Failed to initialize Firebase AI service',
    });
  }
}
