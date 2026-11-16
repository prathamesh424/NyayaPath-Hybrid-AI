// Gnani AI Prisma (STT) and Timbre (TTS) Integration Layer
import { addWavHeaderToRawPcm } from './audioUtils';
import { getAllMultiLangCodes } from './languages';

export interface PrismaTranscriptionResult {
  success: boolean;
  transcript: string;
  detectedLanguage: string;
  processingTime?: number;
  provider: 'gnani-prisma' | 'fallback-demo';
  rawResponse?: any;
  error?: string;
  quotaExceeded?: boolean;
  usedKeySource?: 'custom' | 'env';
}

export interface TimbreTTSResult {
  success: boolean;
  audioDataUrl?: string; // data:audio/wav;base64,...
  contentType?: string;
  provider: 'gnani-timbre' | 'fallback-demo';
  error?: string;
  quotaExceeded?: boolean;
  usedKeySource?: 'custom' | 'env';
}

const DEFAULT_STT_ENDPOINT = process.env.GNANI_STT_URL || 'https://api.vachana.ai/stt/v3';
const DEFAULT_TTS_ENDPOINT = process.env.GNANI_TTS_URL || 'https://api.vachana.ai/api/v1/tts/inference';

export function resolveGnaniKey(explicitKey?: string): { apiKey: string; source: 'custom' | 'env' | 'none' } {
  if (explicitKey && explicitKey.trim() !== '') {
    return { apiKey: explicitKey.trim(), source: 'custom' };
  }
  const envKey = process.env.GNANI_API_KEY || process.env.NEXT_PUBLIC_GNANI_API_KEY || '';
  if (envKey.trim() !== '') {
    return { apiKey: envKey.trim(), source: 'env' };
  }
  return { apiKey: '', source: 'none' };
}

/**
 * Transcribes audio using Gnani AI Prisma v3.0 STT API
 * Supports Indian languages (Marathi, Hindi, Gujarati, Tamil, etc.) and code-mixed Indian English (Hinglish)
 */
export async function transcribeWithGnaniPrisma(params: {
  audioBlobOrBuffer: Blob | Buffer;
  fileName: string;
  languageCode?: string;
  apiKey?: string;
}): Promise<PrismaTranscriptionResult> {
  const { apiKey, source } = resolveGnaniKey(params.apiKey);

  if (!apiKey) {
    return {
      success: false,
      transcript: '',
      detectedLanguage: params.languageCode || 'hi-IN',
      provider: 'fallback-demo',
      error: 'GNANI_API_KEY is not configured. Add it to .env.local or enter your personal key in Settings.',
    };
  }

  try {
    const formData = new FormData();
    const safeFileName = params.fileName ? params.fileName.replace(/\.webm$/i, '.wav') : 'recording.wav';

    // Attach audio file with audio/wav mime type
    if (typeof window === 'undefined' && Buffer.isBuffer(params.audioBlobOrBuffer)) {
      const uint8 = new Uint8Array(params.audioBlobOrBuffer);
      const blob = new Blob([uint8], { type: 'audio/wav' });
      formData.append('audio_file', blob, safeFileName);
    } else if (params.audioBlobOrBuffer instanceof Blob) {
      formData.append('audio_file', params.audioBlobOrBuffer, safeFileName);
    }

    formData.append('model', 'prisma-v3.0');

    // Gnani requires multi_lang_codes when language_code is indic-auto
    const lang = params.languageCode || 'indic-auto';
    if (lang === 'indic-auto') {
      formData.append('language_code', 'indic-auto');
      formData.append('multi_lang_codes', getAllMultiLangCodes());
    } else {
      formData.append('language_code', lang);
    }

    const response = await fetch(DEFAULT_STT_ENDPOINT, {
      method: 'POST',
      headers: {
        'X-API-Key-ID': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text();
      const isQuota =
        response.status === 429 ||
        errText.toLowerCase().includes('quota') ||
        errText.toLowerCase().includes('rate limit') ||
        errText.toLowerCase().includes('limit exceeded');

      return {
        success: false,
        transcript: '',
        detectedLanguage: params.languageCode || 'hi-IN',
        provider: 'gnani-prisma',
        quotaExceeded: isQuota,
        usedKeySource: source === 'custom' ? 'custom' : 'env',
        error: isQuota
          ? `Gnani API limit/quota exceeded (${response.status}). You can enter your personal API key in Settings to continue without interruption.`
          : `Gnani Prisma STT Error (${response.status}): ${errText || response.statusText}`,
      };
    }

    const data = await response.json();
    return {
      success: true,
      transcript: data.transcript || '',
      detectedLanguage: data.detected_language_code || params.languageCode || 'hi-IN',
      processingTime: data.processing_time,
      provider: 'gnani-prisma',
      usedKeySource: source === 'custom' ? 'custom' : 'env',
      rawResponse: data,
    };
  } catch (err: any) {
    return {
      success: false,
      transcript: '',
      detectedLanguage: params.languageCode || 'hi-IN',
      provider: 'gnani-prisma',
      error: err.message || 'Failed to connect to Gnani Prisma STT API',
    };
  }
}

/**
 * Synthesizes speech using Gnani AI Timbre v3.0 TTS API
 * Supported voices for timbre-v3.0: Avinash, Shivani, Lakshmi, Kalpana, Shubham, Prakash, Devansh, Yashraj
 */
export async function synthesizeWithGnaniTimbre(params: {
  text: string;
  languageCode?: string; // 'hi-IN', 'mr-IN', 'en-IN'
  voice?: string;        // 'Shivani', 'Kalpana', 'Avinash', 'Devansh', etc.
  speed?: number;
  apiKey?: string;
}): Promise<TimbreTTSResult> {
  const { apiKey, source } = resolveGnaniKey(params.apiKey);

  if (!apiKey) {
    return {
      success: false,
      provider: 'fallback-demo',
      error: 'GNANI_API_KEY is not configured. Add it to .env.local or enter your personal key in Settings.',
    };
  }

  try {
    // Gnani Timbre timbre-v3.0 strictly restricts speed to [0.85, 1.15]
    const clampedGnaniSpeed = params.speed ? Math.min(1.15, Math.max(0.85, params.speed)) : 1.0;

    const payload = {
      text: params.text,
      voice: params.voice || 'Shivani',
      model: 'timbre-v3.0',
      language: params.languageCode || 'hi-IN',
      speed: clampedGnaniSpeed,
    };

    const response = await fetch(DEFAULT_TTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key-ID': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      const isQuota =
        response.status === 429 ||
        errText.toLowerCase().includes('quota') ||
        errText.toLowerCase().includes('rate limit') ||
        errText.toLowerCase().includes('limit exceeded');

      return {
        success: false,
        provider: 'gnani-timbre',
        quotaExceeded: isQuota,
        usedKeySource: source === 'custom' ? 'custom' : 'env',
        error: isQuota
          ? `Gnani Timbre quota limit reached (${response.status}). Enter personal key in Settings to continue.`
          : `Gnani Timbre Error (${response.status}): ${errText || response.statusText}`,
      };
    }

    const arrayBuffer = await response.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuffer);
    // Timbre v3.0 returns raw 48kHz 16-bit mono PCM. We attach the 44-byte RIFF WAV header for browser playback.
    const wavBuffer = addWavHeaderToRawPcm(rawBuffer, 48000, 1, 16);
    const base64Audio = wavBuffer.toString('base64');
    const audioDataUrl = `data:audio/wav;base64,${base64Audio}`;

    return {
      success: true,
      audioDataUrl,
      contentType: 'audio/wav',
      provider: 'gnani-timbre',
      usedKeySource: source === 'custom' ? 'custom' : 'env',
    };
  } catch (err: any) {
    return {
      success: false,
      provider: 'gnani-timbre',
      error: err.message || 'Failed to connect to Gnani Timbre TTS API',
    };
  }
}

/**
 * Validates a Gnani API key by making a lightweight test request
 */
export async function testGnaniConnection(apiKey?: string): Promise<{ success: boolean; message: string; source?: string }> {
  const { apiKey: keyToTest, source } = resolveGnaniKey(apiKey);

  if (!keyToTest) {
    return {
      success: false,
      message: 'No API key provided and no GNANI_API_KEY found in .env.local. Please enter a key.',
    };
  }

  try {
    const testPayload = {
      text: 'नमस्ते, बात से ब्रीफ में आपका स्वागत है।',
      voice: 'Shivani',
      model: 'timbre-v3.0',
      language: 'hi-IN',
      speed: 1.0,
    };

    const response = await fetch(DEFAULT_TTS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key-ID': keyToTest,
      },
      body: JSON.stringify(testPayload),
    });

    const sourceLabel = source === 'custom' ? 'Personal Custom Key' : 'Chamber .env Key';

    if (response.ok) {
      return {
        success: true,
        source: sourceLabel,
        message: `Connected successfully to Gnani AI using ${sourceLabel}!`,
      };
    } else if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        source: sourceLabel,
        message: `Authentication failed (${response.status}) using ${sourceLabel}. Please verify X-API-Key-ID.`,
      };
    } else if (response.status === 429) {
      return {
        success: false,
        source: sourceLabel,
        message: `Quota/Rate limit exceeded (HTTP 429) on ${sourceLabel}. You can switch keys in Settings.`,
      };
    } else {
      const errText = await response.text();
      return {
        success: false,
        source: sourceLabel,
        message: `Gnani responded with status ${response.status} (${sourceLabel}): ${errText.slice(0, 100)}`,
      };
    }
  } catch (err: any) {
    return {
      success: false,
      message: `Connection error: ${err.message || 'Unable to reach api.vachana.ai'}`,
    };
  }
}
