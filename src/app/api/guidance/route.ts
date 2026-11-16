import { NextRequest, NextResponse } from 'next/server';
import { generateLegalActionPlan } from '@/lib/actionPlanEngine';
import { LanguageCode, HybridExecutionMetadata } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const startTime = performance.now();
  try {
    const body = await req.json();
    const {
      text,
      language = 'hi-IN',
      apiKey,
      inferenceMode = 'prefer_on_device',
      cloudConsent = true,
    } = body as {
      text: string;
      language?: LanguageCode;
      apiKey?: string;
      inferenceMode?: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud';
      cloudConsent?: boolean;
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

    const latencyMs = Math.round(performance.now() - startTime);

    const executionMetadata: HybridExecutionMetadata = {
      inferenceSource: 'in_cloud',
      mode: inferenceMode as any,
      latencyMs,
      modelName: `Firebase Cloud (${plan.providerUsed || 'Gemini 2.5 Flash'})`,
      reason: 'Statutory Indian legal action roadmap & evidentiary analysis executed via Firebase Cloud AI Logic.',
      onDeviceAvailable: false,
      timestamp: new Date().toISOString(),
    };

    plan.hybridExecution = executionMetadata;

    return NextResponse.json({
      success: true,
      plan,
      executionMetadata,
    });
  } catch (err: any) {
    console.error('Legal Action Plan API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to generate legal action plan' },
      { status: 500 }
    );
  }
}
