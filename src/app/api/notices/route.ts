import { NextRequest, NextResponse } from 'next/server';
import { explainNoticeWithAI } from '@/lib/noticeEngine';
import { LanguageCode } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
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

    return NextResponse.json({
      success: true,
      explanation,
    });
  } catch (err: any) {
    console.error('Notice Analysis API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to analyze legal document' },
      { status: 500 }
    );
  }
}

