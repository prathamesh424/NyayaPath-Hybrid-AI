// Firebase Remote Config Integration for NyayaPath Hybrid AI
// Dynamically controls hybrid inference preferences, cloud model names, and feature rollouts
import { getRemoteConfig, fetchAndActivate, getString, getBoolean, isSupported, RemoteConfig } from 'firebase/remote-config';
import { getFirebaseApp } from './config';

export interface NyayaPathRemoteConfig {
  aiHybridModePreference: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud' | 'prefer_in_cloud';
  cloudModelName: string;
  enableClientOnDevice: boolean;
  requireCloudConsent: boolean;
  maxNoticeFileSizeMB: number;
  bannerNoticeText: string;
}

const DEFAULT_CONFIG: NyayaPathRemoteConfig = {
  aiHybridModePreference: 'prefer_on_device',
  cloudModelName: 'gemini-2.5-flash',
  enableClientOnDevice: true,
  requireCloudConsent: true,
  maxNoticeFileSizeMB: 10,
  bannerNoticeText: 'NyayaPath Hybrid AI: Powered by Firebase AI Logic & On-Device Gemini Nano.',
};

let remoteConfigInstance: RemoteConfig | null = null;

export async function initRemoteConfig(): Promise<NyayaPathRemoteConfig> {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;

  try {
    const supported = await isSupported();
    if (!supported) return DEFAULT_CONFIG;

    if (!remoteConfigInstance) {
      const app = getFirebaseApp();
      remoteConfigInstance = getRemoteConfig(app);
      remoteConfigInstance.settings = {
        minimumFetchIntervalMillis: 3600000, // 1 hour in prod
        fetchTimeoutMillis: 5000,
      };

      remoteConfigInstance.defaultConfig = {
        ai_hybrid_mode_preference: DEFAULT_CONFIG.aiHybridModePreference,
        cloud_model_name: DEFAULT_CONFIG.cloudModelName,
        enable_client_on_device: DEFAULT_CONFIG.enableClientOnDevice,
        require_cloud_consent: DEFAULT_CONFIG.requireCloudConsent,
        max_notice_file_size_mb: DEFAULT_CONFIG.maxNoticeFileSizeMB,
        banner_notice_text: DEFAULT_CONFIG.bannerNoticeText,
      };

      try {
        await fetchAndActivate(remoteConfigInstance);
      } catch (err) {
        console.warn('[RemoteConfig] Fetch skipped, using defaults:', err);
      }
    }

    return {
      aiHybridModePreference: (getString(remoteConfigInstance, 'ai_hybrid_mode_preference') || DEFAULT_CONFIG.aiHybridModePreference) as any,
      cloudModelName: getString(remoteConfigInstance, 'cloud_model_name') || DEFAULT_CONFIG.cloudModelName,
      enableClientOnDevice: getBoolean(remoteConfigInstance, 'enable_client_on_device'),
      requireCloudConsent: getBoolean(remoteConfigInstance, 'require_cloud_consent'),
      maxNoticeFileSizeMB: Number(getString(remoteConfigInstance, 'max_notice_file_size_mb')) || DEFAULT_CONFIG.maxNoticeFileSizeMB,
      bannerNoticeText: getString(remoteConfigInstance, 'banner_notice_text') || DEFAULT_CONFIG.bannerNoticeText,
    };
  } catch (err) {
    console.warn('[RemoteConfig] Initialization error:', err);
    return DEFAULT_CONFIG;
  }
}
