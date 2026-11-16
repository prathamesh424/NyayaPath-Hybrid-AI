'use client';

import React, { useState } from 'react';
import {
  X,
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { SupabaseHealthStatus, checkSupabaseHealth } from '@/lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: SupabaseHealthStatus | null;
  onRefreshStatus: () => void;
}

const SCHEMA_SQL = `-- NyayaPath / BaatSeBrief: Supabase Database Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Cases Table
CREATE TABLE IF NOT EXISTS public.cases (
    id VARCHAR(100) PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    case_number VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    client_phone VARCHAR(50),
    client_language VARCHAR(30) DEFAULT 'indic-auto',
    case_type VARCHAR(50) NOT NULL,
    court_jurisdiction VARCHAR(255) NOT NULL,
    advocate_name VARCHAR(150) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    filing_deadline DATE,
    summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Recordings Table
CREATE TABLE IF NOT EXISTS public.recordings (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    duration_seconds INT DEFAULT 0,
    file_size_bytes BIGINT DEFAULT 0,
    audio_url TEXT,
    language_hint VARCHAR(30) DEFAULT 'indic-auto',
    speaker_label VARCHAR(100) DEFAULT 'Client Voice Note',
    status VARCHAR(50) DEFAULT 'uploaded',
    error_message TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Transcripts Table
CREATE TABLE IF NOT EXISTS public.transcripts (
    id VARCHAR(100) PRIMARY KEY,
    recording_id VARCHAR(100) REFERENCES public.recordings(id) ON DELETE CASCADE,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    text_indic TEXT NOT NULL,
    text_english TEXT,
    detected_language VARCHAR(30),
    confidence_score FLOAT DEFAULT 0.95,
    word_count INT DEFAULT 0,
    segments JSONB DEFAULT '[]'::jsonb,
    provider VARCHAR(50) DEFAULT 'gnani-prisma',
    processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Case Intelligence Table
CREATE TABLE IF NOT EXISTS public.case_intelligence (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE UNIQUE,
    legal_classification VARCHAR(150),
    acts_and_sections JSONB DEFAULT '[]'::jsonb,
    narrative_summary TEXT,
    facts JSONB DEFAULT '[]'::jsonb,
    parties JSONB DEFAULT '[]'::jsonb,
    critical_dates JSONB DEFAULT '[]'::jsonb,
    financial_claims JSONB DEFAULT '[]'::jsonb,
    legal_strengths JSONB DEFAULT '[]'::jsonb,
    legal_weaknesses JSONB DEFAULT '[]'::jsonb,
    recommended_strategy TEXT,
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Timeline Events Table
CREATE TABLE IF NOT EXISTS public.timeline_events (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    event_date DATE NOT NULL,
    event_time VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) DEFAULT 'other',
    source_recording_title VARCHAR(255),
    is_disputed BOOLEAN DEFAULT FALSE,
    verified_by_document VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Evidence Items Table
CREATE TABLE IF NOT EXISTS public.evidence_items (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    importance VARCHAR(50) DEFAULT 'high',
    legal_relevance TEXT,
    suggested_source VARCHAR(255),
    document_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Follow-up Questions Table
CREATE TABLE IF NOT EXISTS public.follow_up_questions (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    question_number INT NOT NULL,
    question_text_english TEXT NOT NULL,
    question_text_local TEXT NOT NULL,
    language VARCHAR(30) DEFAULT 'hi-IN',
    category VARCHAR(50) NOT NULL,
    rationale TEXT,
    tts_audio_url TEXT,
    tts_status VARCHAR(50) DEFAULT 'idle',
    client_answer TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Case Briefs Table
CREATE TABLE IF NOT EXISTS public.case_briefs (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE UNIQUE,
    case_number VARCHAR(100) NOT NULL,
    court_heading VARCHAR(255) NOT NULL,
    case_caption VARCHAR(255) NOT NULL,
    summary_of_matter TEXT,
    prayer_and_relief_sought TEXT,
    advocate_notes TEXT,
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Configuration
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_up_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_briefs ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access for web client
DROP POLICY IF EXISTS "Public access cases" ON public.cases;
DROP POLICY IF EXISTS "Public access recordings" ON public.recordings;
DROP POLICY IF EXISTS "Public access transcripts" ON public.transcripts;
DROP POLICY IF EXISTS "Public access case_intelligence" ON public.case_intelligence;
DROP POLICY IF EXISTS "Public access timeline_events" ON public.timeline_events;
DROP POLICY IF EXISTS "Public access evidence_items" ON public.evidence_items;
DROP POLICY IF EXISTS "Public access follow_up_questions" ON public.follow_up_questions;
DROP POLICY IF EXISTS "Public access case_briefs" ON public.case_briefs;

CREATE POLICY "Public access cases" ON public.cases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access recordings" ON public.recordings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access transcripts" ON public.transcripts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access case_intelligence" ON public.case_intelligence FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access timeline_events" ON public.timeline_events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access evidence_items" ON public.evidence_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access follow_up_questions" ON public.follow_up_questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access case_briefs" ON public.case_briefs FOR ALL USING (true) WITH CHECK (true);
`;

export default function SupabaseSetupModal({
  isOpen,
  onClose,
  status,
  onRefreshStatus,
}: SupabaseSetupModalProps) {
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SCHEMA_SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefreshStatus();
    setIsRefreshing(false);
  };

  const projectUrl = status?.url || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://deeitkeziswazepxassq.supabase.co';
  const projectRef = projectUrl.replace('https://', '').split('.')[0];
  const dashboardSqlUrl = `https://supabase.com/dashboard/project/${projectRef}/sql/new`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white dark:bg-obsidian-900 border border-black/[0.08] dark:border-white/[0.08] w-full max-w-2xl rounded-2xl shadow-lifted text-ink-900 dark:text-linen-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.08] dark:border-white/[0.08] bg-linen-100/60 dark:bg-obsidian-950">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-brass-500/15 border border-brass-500/30 rounded-lg text-brass-700 dark:text-brass-400">
              <Database className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-serif font-bold text-ink-900 dark:text-linen-100">
                  Supabase Cloud Database Setup
                </h2>
                <span className="text-[10px] bg-brass-500/20 text-brass-700 dark:text-brass-300 border border-brass-500/30 px-2 py-0.5 rounded-full font-mono font-semibold uppercase">
                  Data Vault
                </span>
              </div>
              <p className="text-xs text-ink-500 dark:text-linen-400">
                Configure cloud persistence for cases, voice notes, and lawyer briefs
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-400 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          {/* Status Alert Banner */}
          <div
            className={`p-3.5 rounded-xl border flex items-start space-x-3 ${
              status?.tablesExist
                ? 'bg-emerald-500/[0.06] border-emerald-500/25 text-emerald-900 dark:text-emerald-200'
                : 'bg-brass-500/[0.08] border-brass-500/30 text-ink-900 dark:text-linen-100'
            }`}
          >
            {status?.tablesExist ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-brass-600 dark:text-brass-400 mt-0.5 shrink-0" />
            )}
            <div className="space-y-1">
              <p className="font-bold">
                {status?.tablesExist
                  ? 'Supabase Cloud Database Connected & Synchronized!'
                  : 'Supabase Credentials Connected • Database Tables Need Setup'}
              </p>
              <p className="text-ink-600 dark:text-linen-300 leading-relaxed">
                {status?.tablesExist
                  ? `Your project at ${projectUrl} is fully active. All matters and recordings are synced to the cloud.`
                  : `Your project endpoint (${projectUrl}) is reached, but the SQL tables (cases, recordings, transcripts) are not yet initialized in Supabase.`}
              </p>
            </div>
          </div>

          {/* Quick 3-Step Setup Instructions */}
          {!status?.tablesExist && (
            <div className="bg-linen-50 dark:bg-obsidian-950/70 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-4 space-y-3">
              <h4 className="font-bold uppercase tracking-wider text-[11px] text-ink-800 dark:text-linen-200 font-mono flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brass-500" />
                <span>3-Step 60-Second Setup:</span>
              </h4>
              <ol className="list-decimal list-inside space-y-2 text-ink-700 dark:text-linen-300 leading-relaxed font-medium">
                <li>
                  Click the button below to{' '}
                  <strong className="text-ink-900 dark:text-linen-100">Copy SQL Schema</strong> to your clipboard.
                </li>
                <li>
                  Open your{' '}
                  <a
                    href={dashboardSqlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brass-700 dark:text-brass-400 font-bold underline inline-flex items-center space-x-0.5"
                  >
                    <span>Supabase SQL Editor</span>
                    <ExternalLink className="w-3 h-3 ml-0.5 inline" />
                  </a>
                  .
                </li>
                <li>
                  Paste the SQL script and click <strong className="text-ink-900 dark:text-linen-100">Run</strong>. Your tables will be created instantly.
                </li>
              </ol>
            </div>
          )}

          {/* SQL Preview Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono uppercase font-bold text-ink-600 dark:text-linen-400">
                SQL Migration Script (supabase/schema.sql):
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center space-x-1 text-xs px-2.5 py-1 rounded-md bg-brass-500 text-obsidian-950 font-bold shadow-xs hover:bg-brass-400 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 stroke-[2.5]" />
                    <span>Copy SQL Schema</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              readOnly
              rows={8}
              value={SCHEMA_SQL}
              className="w-full bg-linen-100/70 dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] rounded-xl p-3 font-mono text-[11px] text-ink-800 dark:text-linen-200 leading-relaxed focus:outline-none"
            />
          </div>

          {/* Safe Fallback Guarantee Note */}
          <div className="p-3 bg-linen-100/60 dark:bg-obsidian-850 border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center space-x-2 text-[11px] text-ink-600 dark:text-linen-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>Zero Data Loss Guarantee:</strong> NyayaPath automatically stores all matters, recordings, and case briefs safely in your Local Chamber Vault, even if Supabase is offline or tables are pending.
            </span>
          </div>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
            <a
              href={dashboardSqlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg border border-black/[0.08] dark:border-white/[0.08] hover:bg-black/5 dark:hover:bg-white/5 font-semibold text-xs text-ink-900 dark:text-linen-100 transition-colors"
            >
              <span>Open Supabase SQL Editor</span>
              <ExternalLink className="w-3.5 h-3.5 text-brass-500" />
            </a>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-linen-100 dark:bg-obsidian-800 hover:bg-linen-200 dark:hover:bg-obsidian-750 font-semibold text-xs text-ink-800 dark:text-linen-200 border border-black/[0.08] dark:border-white/[0.08] transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-brass-500 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Test Connection Status</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="btn-gold px-4 py-2 rounded-lg text-xs font-bold shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

