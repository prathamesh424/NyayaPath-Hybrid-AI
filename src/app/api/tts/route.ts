import { NextRequest, NextResponse } from 'next/server';
import { synthesizeWithGnaniTimbre } from '@/lib/gnani';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, language, voice, speed, apiKey, questionId } = body;

    if (!text) {
      return NextResponse.json({ error: 'Text is required for TTS synthesis' }, { status: 400 });
    }

    const effectiveApiKey = apiKey || process.env.GNANI_API_KEY || process.env.NEXT_PUBLIC_GNANI_API_KEY;

    // Call actual Gnani AI Timbre TTS API
    const result = await synthesizeWithGnaniTimbre({
      text,
      languageCode: language || 'hi-IN',
      voice: voice || 'Shivani',
      speed: Number(speed) || 1.0,
      apiKey: effectiveApiKey,
    });

    if (result.success && result.audioDataUrl) {
      return NextResponse.json({
        success: true,
        audioDataUrl: result.audioDataUrl,
        provider: 'gnani-timbre',
        usedKeySource: result.usedKeySource,
        questionId,
      });
    }

    // If no Gnani API key or quota exceeded, return response enabling browser speech synthesis
    return NextResponse.json({
      success: false,
      useBrowserTTS: true,
      textToSpeak: text,
      language: language || 'hi-IN',
      provider: 'fallback-browser',
      quotaExceeded: Boolean(result.quotaExceeded),
      usedKeySource: result.usedKeySource,
      message: result.error || 'Gnani API key not configured. Using client-side speech synthesis.',
      questionId,
    });
  } catch (err: any) {
    console.error('TTS API error:', err);
    return NextResponse.json({ error: err.message || 'TTS generation failed' }, { status: 500 });
  }
}

