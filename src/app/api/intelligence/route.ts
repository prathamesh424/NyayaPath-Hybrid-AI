import { NextRequest, NextResponse } from 'next/server';
import { analyzeTranscriptsWithLLM } from '@/lib/llm';
import { Case, Transcript } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { caseInfo, transcripts, geminiApiKey } = body as {
      caseInfo: Case;
      transcripts: Transcript[];
      geminiApiKey?: string;
    };

    if (!caseInfo || !transcripts || transcripts.length === 0) {
      return NextResponse.json(
        { error: 'Case information and at least one transcript are required' },
        { status: 400 }
      );
    }

    const result = await analyzeTranscriptsWithLLM({
      caseInfo,
      transcripts,
      apiKey: geminiApiKey,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error('Legal Intelligence API error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to extract case intelligence' },
      { status: 500 }
    );
  }
}

