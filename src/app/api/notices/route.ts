import { NextRequest, NextResponse } from 'next/server';
import { explainNoticeWithAI } from '@/lib/noticeEngine';
import { LanguageCode, HybridExecutionMetadata } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const startTime = performance.now();
  try {
    const body = await req.json();
    const { text, language = 'hi-IN', apiKey, groqApiKey } = body as {
      text: string;
      language?: LanguageCode;
      apiKey?: string;
      groqApiKey?: string;
    };

    if (!text || text.trim() === '') {
      return NextResponse.json(
        { error: 'Document text or legal notice content is required' },
        { status: 400 }
      );
    }

    const explanation = await explainNoticeWithAI({
      text,
      language,
      apiKey,
      groqApiKey,
    });

    const latencyMs = Math.round(performance.now() - startTime);
    const executionMetadata: HybridExecutionMetadata = {
      inferenceSource: 'in_cloud',
      mode: 'only_in_cloud',
      latencyMs,
      modelName: 'Firebase Cloud AI (Gemini 2.5 Flash)',
      reason: 'Deep multi-clause statutory analysis of legal notice executed via Firebase Cloud AI.',
      onDeviceAvailable: false,
      timestamp: new Date().toISOString(),
    };

    (explanation as any).hybridExecution = executionMetadata;

    return NextResponse.json({
      success: true,
      explanation,
      executionMetadata,
    });
  } catch (err: any) {
    console.error('Notice Analysis API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to analyze legal document' },
      { status: 500 }
    );
  }
}
