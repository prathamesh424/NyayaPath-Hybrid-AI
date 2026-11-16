import { NextRequest, NextResponse } from 'next/server';
import { generateLegalActionPlan } from '@/lib/actionPlanEngine';
import { LanguageCode } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, language = 'hi-IN', apiKey } = body as {
      text: string;
      language?: LanguageCode;
      apiKey?: string;
    };

    if (!text || text.trim() === '') {
      return NextResponse.json(
        { error: 'Problem description or spoken statement is required' },
        { status: 400 }
      );
    }

    const plan = await generateLegalActionPlan({
      text,
      language,
      apiKey,
    });

    return NextResponse.json({
      success: true,
      plan,
    });
  } catch (err: any) {
    console.error('Legal Action Plan API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to generate legal action plan' },
      { status: 500 }
    );
  }
}

