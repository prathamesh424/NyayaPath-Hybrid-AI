'use client';

import React from 'react';
import Link from 'next/link';
import {
  Mic,
  BookOpen,
  Briefcase,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  FileText,
  Volume2,
  Clock,
  HelpCircle,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import VoiceAssistantHero from '@/components/VoiceAssistantHero';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 text-ink-900 dark:text-linen-100 flex flex-col selection:bg-brass-500 selection:text-obsidian-950 transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-8">
        {/* Mobile Navigation bar for quick route switching */}
        <div className="md:hidden grid grid-cols-4 gap-1 p-1 bg-linen-100 dark:bg-obsidian-900 rounded-xl text-[11px] font-bold text-center border border-black/[0.06] dark:border-white/[0.08]">
          <Link
            href="/"
            className="py-2 rounded-lg bg-obsidian-950 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs"
          >
            Voice Planner
          </Link>
          <Link
            href="/notices"
            className="py-2 rounded-lg text-ink-600 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100"
          >
            Notices
          </Link>
          <Link
            href="/lawyer-prep"
            className="py-2 rounded-lg text-ink-600 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100"
          >
            Lawyer Prep
          </Link>
          <Link
            href="/cases"
            className="py-2 rounded-lg text-ink-600 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100"
          >
            Case Vault
          </Link>
        </div>

        {/* CORE VOICE-FIRST LEGAL ACTION PLANNER */}
        <div className="space-y-8 animate-in fade-in duration-200">
          <VoiceAssistantHero />

          {/* 3 Quick Feature Cards linking to the other dedicated routes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <Link
              href="/notices"
              className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] hover:border-brass-500/50 rounded-2xl p-5 shadow-subtle hover:shadow-lifted transition-all group block"
            >
              <div className="w-10 h-10 rounded-xl bg-brass-500/10 dark:bg-brass-500/15 text-brass-700 dark:text-brass-300 border border-brass-500/25 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-sm font-serif font-bold text-ink-900 dark:text-linen-100 group-hover:text-brass-700 dark:group-hover:text-brass-300 transition-colors">
                Notice & Contract Guardian
              </h3>
              <p className="text-xs text-ink-500 dark:text-linen-400 mt-1 leading-relaxed">
                Upload or paste legal notices, rental agreements, employment bonds, or loan papers to spot traps and obligations.
              </p>
              <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brass-700 dark:text-brass-400 mt-3 font-mono">
                <span>Analyze Notice & Agreement</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/lawyer-prep"
              className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] hover:border-brass-500/50 rounded-2xl p-5 shadow-subtle hover:shadow-lifted transition-all group block"
            >
              <div className="w-10 h-10 rounded-xl bg-brass-500/10 dark:bg-brass-500/15 text-brass-700 dark:text-brass-300 border border-brass-500/25 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-sm font-serif font-bold text-ink-900 dark:text-linen-100 group-hover:text-brass-700 dark:group-hover:text-brass-300 transition-colors">
                Meeting an Advocate?
              </h3>
              <p className="text-xs text-ink-500 dark:text-linen-400 mt-1 leading-relaxed">
                Generate a meeting prep kit: documents to bring, key questions to ask, strategic dos & don'ts, and fee estimates.
              </p>
              <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brass-700 dark:text-brass-400 mt-3 font-mono">
                <span>Open Lawyer Prep Kit</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/cases"
              className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] hover:border-brass-500/50 rounded-2xl p-5 shadow-subtle hover:shadow-lifted transition-all group block"
            >
              <div className="w-10 h-10 rounded-xl bg-brass-500/10 dark:bg-brass-500/15 text-brass-700 dark:text-brass-300 border border-brass-500/25 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-sm font-serif font-bold text-ink-900 dark:text-linen-100 group-hover:text-brass-700 dark:group-hover:text-brass-300 transition-colors">
                Case Vault & Matter Records
              </h3>
              <p className="text-xs text-ink-500 dark:text-linen-400 mt-1 leading-relaxed">
                Browse saved legal matters, search filings, upload client WhatsApp audio recordings, and download court-ready PDFs.
              </p>
              <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brass-700 dark:text-brass-400 mt-3 font-mono">
                <span>Open Case Vault</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
