import { NextRequest, NextResponse } from 'next/server';
import { testGnaniConnection } from '@/lib/gnani';

export const dynamic = 'force-dynamic';
export const maxDuration = 15;

export async function POST(req: NextRequest) {
  try {
    const { gnaniApiKey } = await req.json();
    const result = await testGnaniConnection(gnaniApiKey);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Error testing connection' },
      { status: 500 }
    );
  }
}

