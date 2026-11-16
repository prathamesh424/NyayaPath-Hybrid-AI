import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const maxDuration = 10;

export async function GET(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (!url || !key || url.includes('your-project') || !url.startsWith('https://')) {
    return NextResponse.json({
      configured: false,
      connected: false,
      tablesExist: false,
      url: '',
      message: 'Supabase credentials not configured in environment. Local Vault active.',
    });
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false },
    });

    // Probe cases table with 4-second timeout
    const timeoutPromise = new Promise<{ data: null; error: { message: string; code: string } }>(resolve =>
      setTimeout(
        () => resolve({ data: null, error: { message: 'Connection timeout after 4s', code: 'TIMEOUT' } }),
        4000
      )
    );

    const queryPromise = supabase.from('cases').select('id').limit(1);
    const result = await Promise.race([queryPromise, timeoutPromise]);

    if (result.error) {
      const isMissingTable =
        result.error.code === 'PGRST205' ||
        result.error.message?.includes('schema cache') ||
        result.error.message?.includes('not find the table') ||
        result.error.message?.includes('does not exist');

      return NextResponse.json({
        configured: true,
        connected: !result.error.message?.includes('timeout') && !result.error.message?.includes('fetch failed'),
        tablesExist: false,
        url,
        errorCode: result.error.code,
        errorMessage: result.error.message,
        isMissingTable,
        message: isMissingTable
          ? 'Connected to Supabase, but SQL tables are not initialized yet.'
          : result.error.message,
      });
    }

    return NextResponse.json({
      configured: true,
      connected: true,
      tablesExist: true,
      url,
      message: 'Supabase cloud database is connected and ready.',
    });
  } catch (err: any) {
    return NextResponse.json({
      configured: true,
      connected: false,
      tablesExist: false,
      url,
      errorMessage: err.message,
      message: 'Failed to connect to Supabase server.',
    });
  }
}

