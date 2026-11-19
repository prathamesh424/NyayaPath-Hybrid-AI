// NyayaPath Hybrid AI - Firebase AI Logic Hybrid Inference Engine
// Seamlessly routes between Chrome On-Device AI (Gemini Nano) and Cloud AI (Gemini Flash)
import { getFirebaseApp } from './config';
import {
  getAI,
  GoogleAIBackend,
  getGenerativeModel,
  InferenceMode,
  InferenceSource,
  GenerativeModel,
} from 'firebase/ai';
import { LegalActionPlan, LanguageCode } from '@/types';
import { getLanguageMeta } from '@/lib/languages';

export interface HybridExecutionMetadata {
  inferenceSource: 'on_device' | 'in_cloud';
  mode: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud' | 'prefer_in_cloud';
  latencyMs: number;
  modelName: string;
  reason: string;
  onDeviceAvailable: boolean;
  timestamp: string;
}

export interface HybridExecutionResult {
  text: string;
  metadata: HybridExecutionMetadata;
}

export interface OnDeviceCapabilities {
  supported: boolean;
  browser: string;
  hasWindowAI: boolean;
  hasPromptAPI: boolean;
  statusMessage: string;
}

// Cached model references
let hybridModelInstance: GenerativeModel | null = null;
let cloudOnlyModelInstance: GenerativeModel | null = null;
let deviceModelInitialized = false;

/**
 * Check if the current browser environment supports on-device AI (Chrome 139+ Prompt API / Gemini Nano)
 */
export async function checkOnDeviceCapabilities(): Promise<OnDeviceCapabilities> {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      browser: 'server',
      hasWindowAI: false,
      hasPromptAPI: false,
      statusMessage: 'Server-side environment: routing to Firebase Cloud AI.',
    };
  }

  const userAgent = navigator.userAgent;
  const isChrome = /Chrome/.test(userAgent) && !/Chromium|Edge|Edg|OPR|Opera/.test(userAgent);
  const win = window as any;
  const hasWindowAI = typeof win.ai !== 'undefined';
  const hasPromptAPI = typeof win.ai?.languageModel !== 'undefined' || typeof win.ai?.assistant !== 'undefined';

  if (hasPromptAPI) {
    try {
      const capabilities = await win.ai.languageModel?.capabilities?.();
      const available = capabilities?.available;
      if (available === 'readily' || available === 'after-download') {
        return {
          supported: true,
          browser: 'Chrome (Prompt API Active)',
          hasWindowAI: true,
          hasPromptAPI: true,
          statusMessage: `On-Device AI ready (${available === 'readily' ? 'Installed' : 'Downloadable'}). Runs 100% locally on your machine.`,
        };
      }
    } catch {
      // Fall through to general support check
    }
    return {
      supported: true,
      browser: 'Chrome (Prompt API Present)',
      hasWindowAI: true,
      hasPromptAPI: true,
      statusMessage: 'Chrome Prompt API detected. Preferred for private on-device processing.',
    };
  }

  if (isChrome) {
    return {
      supported: false,
      browser: 'Chrome Desktop',
      hasWindowAI: false,
      hasPromptAPI: false,
      statusMessage: 'Chrome detected without Prompt API flag. Switching to secure Firebase Cloud AI.',
    };
  }

  return {
    supported: false,
    browser: navigator.userAgent.split(' ')[0] || 'Browser',
    hasWindowAI: false,
    hasPromptAPI: false,
    statusMessage: 'Browser lacks local Gemini Nano support. Automatically routing to Firebase Cloud AI.',
  };
}

/**
 * Initialize and get the Firebase AI Logic GenerativeModel instance
 */
export function getHybridGenerativeModel(
  mode: InferenceMode = InferenceMode.PREFER_ON_DEVICE,
  cloudModelName = 'gemini-2.5-flash'
): GenerativeModel {
  const app = getFirebaseApp();
  const ai = getAI(app, { backend: new GoogleAIBackend() });

  if (mode === InferenceMode.ONLY_IN_CLOUD) {
    if (!cloudOnlyModelInstance) {
      cloudOnlyModelInstance = getGenerativeModel(ai, {
        model: cloudModelName,
        mode: InferenceMode.ONLY_IN_CLOUD,
      });
    }
    return cloudOnlyModelInstance;
  }

  if (!hybridModelInstance) {
    hybridModelInstance = getGenerativeModel(ai, {
      mode: mode,
      inCloudParams: {
        model: cloudModelName,
      },
      onDeviceParams: {},
    });
  }

  return hybridModelInstance;
}

/**
 * Trigger explicit on-device model initialization and download tracking if supported
 */
export async function initializeOnDeviceModel(
  onProgress?: (progressRatio: number) => void
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (deviceModelInitialized) return true;

  try {
    const model = getHybridGenerativeModel(InferenceMode.PREFER_ON_DEVICE);
    if (typeof (model as any).initializeDeviceModel === 'function') {
      await (model as any).initializeDeviceModel((val: number) => {
        onProgress?.(val);
      });
      deviceModelInitialized = true;
      return true;
    }
    return false;
  } catch (err) {
    console.warn('[Firebase AI Logic] initializeDeviceModel notice:', err);
    return false;
  }
}

/**
 * Core Hybrid Inference Runner: Executes prompt through Firebase AI Logic,
 * dynamically records whether inference occurred on-device or in-cloud.
 */
export async function runHybridInference(
  prompt: string,
  options?: {
    mode?: InferenceMode;
    cloudModelName?: string;
    taskType?: 'intake' | 'classification' | 'reasoning' | 'notice_analysis';
  }
): Promise<HybridExecutionResult> {
  const startTime = performance.now();
  const mode = options?.mode || InferenceMode.PREFER_ON_DEVICE;
  const cloudModel = options?.cloudModelName || 'gemini-2.5-flash';
  const taskType = options?.taskType || 'reasoning';

  const capabilities = await checkOnDeviceCapabilities();
  const model = getHybridGenerativeModel(mode, cloudModel);

  try {
    const result = await model.generateContent(prompt);
    const duration = Math.round(performance.now() - startTime);

    // Extract genuine inferenceSource reported by Firebase AI Logic
    const rawSource = (result.response as any)?.inferenceSource;
    const isLocal = rawSource === InferenceSource.ON_DEVICE || rawSource === 'on_device';
    const source: 'on_device' | 'in_cloud' = isLocal ? 'on_device' : 'in_cloud';

    let reason = '';
    if (source === 'on_device') {
      reason = 'Executed privately on-device via Chrome Built-in AI (Gemini Nano). Zero network latency, zero cloud token cost.';
    } else if (capabilities.supported && mode === InferenceMode.PREFER_ON_DEVICE) {
      reason = 'Local model uninitialized or complexity triggered automated cloud fallback to Gemini Flash.';
    } else if (!capabilities.supported) {
      reason = 'Client environment does not feature local Prompt API. Seamlessly handled by Firebase Cloud AI.';
    } else {
      reason = 'Advanced legal analysis routed directly to Firebase Cloud AI for deep multi-statute reasoning.';
    }

    const text = result.response.text();

    return {
      text,
      metadata: {
        inferenceSource: source,
        mode: mode as any,
        latencyMs: duration,
        modelName: source === 'on_device' ? 'Gemini Nano (On-Device)' : `Firebase Cloud (${cloudModel})`,
        reason,
        onDeviceAvailable: capabilities.supported,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (err: any) {
    if (err?.message?.includes('App Check') || err?.message?.includes('401')) {
      console.warn(
        '[Firebase AI Logic] App Check blocked client-direct cloud inference. Using safe server-side / local fallback.\n' +
        '-> To enable direct client cloud inference on localhost, either:\n' +
        '   1. Open Firebase Console > App Check > APIs > Vertex AI in Firebase and toggle to "Unenforced".\n' +
        '   2. Or register your debug token in Firebase Console > App Check > Apps > Manage debug tokens.'
      );
    } else {
      console.warn('[Firebase AI Logic] Hybrid generation encountered an issue, attempting safe fallback:', err);
    }
    const duration = Math.round(performance.now() - startTime);

    // If on-device only was forced and failed, rethrow with clear error
    if (mode === InferenceMode.ONLY_ON_DEVICE) {
      throw new Error(`On-device inference requested but unavailable on this device: ${err.message}`);
    }

    // Try cloud fallback via internal endpoint if client direct call failed
    const fallbackRes = await fetch('/api/guidance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: prompt,
        task: taskType,
      }),
    });

    if (fallbackRes.ok) {
      const data = await fallbackRes.json();
      return {
        text: typeof data.plan === 'object' ? JSON.stringify(data.plan) : data.plan || '',
        metadata: {
          inferenceSource: 'in_cloud',
          mode: 'prefer_on_device',
          latencyMs: duration,
          modelName: `Firebase Cloud Fallback (${cloudModel})`,
          reason: 'Client-side hybrid request encountered network/security constraint; seamlessly recovered via Firebase Cloud fallback.',
          onDeviceAvailable: capabilities.supported,
          timestamp: new Date().toISOString(),
        },
      };
    }

    throw err;
  }
}

/**
 * Task A: On-Device AI Intake & Classification
 * Extracts category, key entities, dates, confirmed facts, and follow-up question
 */
export async function extractOnDeviceIntake(
  userText: string,
  languageCode: LanguageCode = 'hi-IN'
): Promise<{
  category: string;
  topic: string;
  confirmedFacts: string[];
  parties: string[];
  criticalDates: string[];
  followUpQuestion: string;
  metadata: HybridExecutionMetadata;
}> {
  const meta = getLanguageMeta(languageCode);
  const prompt = `You are NyayaPath On-Device Legal Classifier.
Analyze this citizen's statement in ${meta.label}:
"${userText}"

Extract and output strictly valid JSON:
{
  "category": string (e.g. "Traffic & Motor Vehicle", "Cheque Bounce (Sec 138)", "Tenancy & Eviction", "Property & Land Dispute", "Consumer Protection", "Cyber Banking Fraud", "Police Notice & Criminal"),
  "topic": string (concise 3-6 word title),
  "confirmedFacts": [string] (list 2-4 factual points confirmed by the user),
  "parties": [string] (names, companies, or roles mentioned, e.g. "Landlord", "Driver", "Accused"),
  "criticalDates": [string] (any dates, months, or timeframes mentioned),
  "followUpQuestion": string (ONE clear, essential question to ask the user next in ${meta.label})
}`;

  const result = await runHybridInference(prompt, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    taskType: 'intake',
  });

  try {
    const cleaned = result.text.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      category: parsed.category || 'General Legal Inquiry',
      topic: parsed.topic || 'Legal Consultation',
      confirmedFacts: Array.isArray(parsed.confirmedFacts) ? parsed.confirmedFacts : [userText],
      parties: Array.isArray(parsed.parties) ? parsed.parties : [],
      criticalDates: Array.isArray(parsed.criticalDates) ? parsed.criticalDates : [],
      followUpQuestion: parsed.followUpQuestion || 'क्या आपके पास इस मामले से जुड़े कोई कागजात या नोटिस हैं?',
      metadata: result.metadata,
    };
  } catch {
    // Graceful parsing fallback
    return {
      category: 'General Indian Legal Matter',
      topic: 'Legal Assessment',
      confirmedFacts: [userText],
      parties: [],
      criticalDates: [],
      followUpQuestion: 'क्या आपके पास कोई रसीद, नोटिस या संदेश उपलब्ध है?',
      metadata: result.metadata,
    };
  }
}
