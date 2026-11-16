import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedUrl = '';
let cachedKey = '';

function getResolvedCredentials(): { url: string; key: string } {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  let key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  // Check client-side stored settings if in browser
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('baatsebrief_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.supabaseUrl && parsed.supabaseUrl.trim() !== '') {
          url = parsed.supabaseUrl.trim();
        }
        if (parsed.supabaseAnonKey && parsed.supabaseAnonKey.trim() !== '') {
          key = parsed.supabaseAnonKey.trim();
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  return { url, key };
}

export function getSupabase(): SupabaseClient | null {
  const { url, key } = getResolvedCredentials();

  if (!url || !key || url.includes('your-project') || !url.startsWith('https://')) {
    return null;
  }

  if (!cachedClient || cachedUrl !== url || cachedKey !== key) {
    cachedUrl = url;
    cachedKey = key;
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getResolvedCredentials();
  return Boolean(
    url &&
    key &&
    !url.includes('your-project') &&
    url.startsWith('https://')
  );
}

export type SupabaseHealthStatus = {
  isConfigured: boolean;
  isConnected: boolean;
  tablesExist: boolean;
  url: string;
  error?: string;
  message?: string;
};

export async function checkSupabaseHealth(): Promise<SupabaseHealthStatus> {
  const { url } = getResolvedCredentials();
  const supabase = getSupabase();

  if (!supabase || !isSupabaseConfigured()) {
    return {
      isConfigured: false,
      isConnected: false,
      tablesExist: false,
      url: '',
      message: 'Supabase credentials not configured. Local Vault storage is active.',
    };
  }

  try {
    // 3-second timeout probe to prevent any hanging in the UI
    const timeoutPromise = new Promise<{ data: null; error: { message: string; code: string } }>(resolve =>
      setTimeout(
        () => resolve({ data: null, error: { message: 'Connection timeout after 3s', code: 'TIMEOUT' } }),
        3000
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

      if (isMissingTable) {
        return {
          isConfigured: true,
          isConnected: true,
          tablesExist: false,
          url,
          error: "Table 'cases' not found in public schema.",
          message: 'Supabase connected! SQL tables are not yet initialized. Run the provided schema in your Supabase SQL Editor.',
        };
      }

      return {
        isConfigured: true,
        isConnected: false,
        tablesExist: false,
        url,
        error: result.error.message,
        message: `Supabase connection issue: ${result.error.message}`,
      };
    }

    return {
      isConfigured: true,
      isConnected: true,
      tablesExist: true,
      url,
      message: 'Supabase cloud database is connected and active.',
    };
  } catch (err: any) {
    return {
      isConfigured: true,
      isConnected: false,
      tablesExist: false,
      url,
      error: err.message || 'Connection failed',
      message: 'Failed to connect to Supabase. Operating in Local Vault mode.',
    };
  }
}
