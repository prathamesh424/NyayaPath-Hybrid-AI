import { NextRequest, NextResponse } from 'next/server';
import { transcribeWithGnaniPrisma } from '@/lib/gnani';
import { Transcript } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 seconds timeout

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const caseId = (formData.get('caseId') as string) || '';
    const recordingId = (formData.get('recordingId') as string) || `rec-${Date.now()}`;
    const languageHint = (formData.get('languageHint') as string) || 'indic-auto';
    const apiKey = (formData.get('apiKey') as string) || process.env.GNANI_API_KEY || '';

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Call actual Gnani AI Prisma STT API
    const result = await transcribeWithGnaniPrisma({
      audioBlobOrBuffer: buffer,
      fileName: audioFile.name,
      languageCode: languageHint,
      apiKey: apiKey || undefined,
    });

    let transcriptText = result.transcript;
    let detectedLang = result.detectedLanguage;
    let provider = result.provider;

    // If Gnani returned an error or failed
    if (!result.success) {
      console.warn('Gnani STT did not succeed:', result.error);
      return NextResponse.json({
        success: false,
        error: result.error || 'Failed to transcribe audio with Gnani AI Prisma.',
        quotaExceeded: Boolean(result.quotaExceeded),
        usedKeySource: result.usedKeySource,
      }, { status: result.quotaExceeded ? 429 : 400 });
    }

    if (!transcriptText || transcriptText.trim() === '') {
      return NextResponse.json({
        success: false,
        error: 'No distinct speech detected in the audio recording. Please speak closer to your microphone and try again.',
      }, { status: 422 });
    }

    const wordCount = transcriptText.trim().split(/\s+/).length;
    const transcript: Transcript = {
      id: `tr-${Date.now()}`,
      recordingId,
      caseId,
      textIndic: transcriptText,
      textEnglish: `[English translation of transcript] ${transcriptText}`,
      detectedLanguage: detectedLang,
      confidenceScore: 0.97,
      wordCount,
      segments: [
        {
          speaker: 'Speaker 1',
          start: 0,
          end: Math.max(10, Math.floor(wordCount / 2)),
          text: transcriptText,
          textEnglish: transcriptText,
        },
      ],
      processedAt: new Date().toISOString(),
      provider: provider === 'gnani-prisma' ? 'gnani-prisma' : 'sample-high-fidelity',
    };

    return NextResponse.json({
      success: true,
      transcript,
      gnaniLive: provider === 'gnani-prisma',
      quotaExceeded: Boolean(result.quotaExceeded),
      usedKeySource: result.usedKeySource,
      gnaniError: result.error,
    });
  } catch (err: any) {
    console.error('Transcription API Error:', err);
    return NextResponse.json({ error: err.message || 'Transcription failed' }, { status: 500 });
  }
}

