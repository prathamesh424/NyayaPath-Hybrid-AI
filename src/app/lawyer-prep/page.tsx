'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Briefcase, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import LawyerMeetingPrep from '@/components/LawyerMeetingPrep';

export default function LawyerPrepPage() {
  return (
    <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 text-ink-900 dark:text-linen-100 flex flex-col selection:bg-brass-500 selection:text-obsidian-950 transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* Mobile Navigation bar */}
        <div className="md:hidden grid grid-cols-4 gap-1 p-1 bg-linen-100 dark:bg-obsidian-900 rounded-xl text-[11px] font-bold text-center border border-black/[0.06] dark:border-white/[0.08]">
          <Link
            href="/"
            className="py-2 rounded-lg text-ink-600 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100"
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
            className="py-2 rounded-lg bg-obsidian-950 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs"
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

        {/* Back Link & Header */}
        <div className="flex items-center justify-between pb-2">
          <Link
            href="/"
            className="inline-flex items-center space-x-1 text-xs text-ink-500 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100 transition-colors font-mono"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Voice Planner</span>
          </Link>
          <div className="flex items-center space-x-1.5 text-xs text-brass-700 dark:text-brass-400 font-mono">
            <Briefcase className="w-4 h-4 text-brass-500" />
            <span>Lawyer Consultation & Hearing Prep</span>
          </div>
        </div>

        {/* Lawyer Meeting Prep Component */}
        <div className="animate-in fade-in duration-200">
          <LawyerMeetingPrep />
        </div>
      </main>
    </div>
  );
}

