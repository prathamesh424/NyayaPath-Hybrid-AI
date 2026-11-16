'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Layers,
  Plus,
  Search,
  ArrowRight,
  Phone,
  Landmark,
  Languages,
  Clock,
  Mic,
  FolderOpen,
  ArrowLeft,
  Database,
  CheckCircle2,
  AlertCircle,
  HardDrive,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import NewCaseModal from '@/components/NewCaseModal';
import SupabaseSetupModal from '@/components/SupabaseSetupModal';
import { getCases } from '@/lib/storage';
import { Case, CaseStatus } from '@/types';
import { useAuth } from '@/lib/authContext';
import { getLanguageMeta } from '@/lib/languages';
import { checkSupabaseHealth, SupabaseHealthStatus } from '@/lib/supabase';

export default function CasesPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseHealthStatus | null>(null);

  const loadCases = async () => {
    const list = await getCases();
    setCases(list);
  };

  const refreshSupabaseStatus = async () => {
    const status = await checkSupabaseHealth();
    setSupabaseStatus(status);
  };

  useEffect(() => {
    loadCases();
    refreshSupabaseStatus();
  }, []);

  const filteredCases = cases.filter(c => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(q) ||
      c.clientName.toLowerCase().includes(q) ||
      c.caseNumber.toLowerCase().includes(q) ||
      c.courtJurisdiction.toLowerCase().includes(q);

    const matchesType = selectedType === 'all' || c.caseType === selectedType;
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getLanguagePill = (lang: string) => {
    const meta = getLanguageMeta(lang);
    return { label: meta.label, bg: meta.badgeClass };
  };

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case 'brief_ready':
        return { label: 'Brief Ready', bg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20' };
      case 'in_review':
        return { label: 'Under Review', bg: 'bg-brass-500/10 text-brass-700 dark:text-brass-300 border-brass-500/20' };
      case 'filed':
        return { label: 'Filed in Court', bg: 'bg-linen-200/60 text-ink-700 dark:bg-obsidian-800 dark:text-linen-200 border-black/[0.08] dark:border-white/[0.08]' };
      default:
        return { label: 'Active Matter', bg: 'bg-linen-100 text-ink-700 dark:bg-obsidian-850 dark:text-linen-300 border-black/[0.08] dark:border-white/[0.08]' };
    }
  };

  const userName = user?.fullName || 'User';

  return (
    <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 text-ink-900 dark:text-linen-100 flex flex-col selection:bg-brass-500 selection:text-obsidian-950 transition-colors duration-200">
      <Navbar onCaseCreated={loadCases} />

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
            className="py-2 rounded-lg text-ink-600 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100"
          >
            Lawyer Prep
          </Link>
          <Link
            href="/cases"
            className="py-2 rounded-lg bg-obsidian-950 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs"
          >
            Case Vault
          </Link>
        </div>

        {/* Top Header Card with Supabase Cloud Status Indicator */}
        <div className="bg-obsidian-950 text-linen-100 rounded-2xl p-6 shadow-subtle border border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-brass-400">
                Case Vault • {userName}
              </span>

              {/* Supabase Cloud Live Status Pill */}
              {supabaseStatus?.tablesExist ? (
                <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <Database className="w-3 h-3 text-emerald-400" />
                  <span>Supabase Cloud: Synced</span>
                </span>
              ) : supabaseStatus?.isConfigured ? (
                <button
                  type="button"
                  onClick={() => setShowSqlModal(true)}
                  className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-semibold bg-brass-500/20 text-brass-300 hover:bg-brass-500/30 border border-brass-500/40 px-2 py-0.5 rounded-full transition-colors cursor-pointer"
                  title="Supabase is reached but database tables are not yet created. Click to view SQL schema."
                >
                  <AlertCircle className="w-3 h-3 text-brass-400 animate-pulse" />
                  <span>Supabase: Tables Pending Setup (Click to Initialize)</span>
                </button>
              ) : (
                <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono font-semibold bg-white/10 text-linen-300 border border-white/10 px-2 py-0.5 rounded-full">
                  <HardDrive className="w-3 h-3 text-linen-400" />
                  <span>Local Chamber Vault</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-linen-50 mt-1 tracking-tight">
              Registered Legal Matters & Case Briefs
            </h1>
            <p className="text-xs text-linen-300/80 mt-0.5">
              Organize WhatsApp voice recordings, generate court briefs, and track procedural deadlines
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {supabaseStatus?.isConfigured && !supabaseStatus?.tablesExist && (
              <button
                type="button"
                onClick={() => setShowSqlModal(true)}
                className="flex items-center space-x-1.5 px-3 py-2 bg-obsidian-900 hover:bg-obsidian-850 text-brass-300 rounded-xl border border-brass-500/30 text-xs font-semibold transition-colors"
              >
                <Database className="w-3.5 h-3.5 text-brass-400" />
                <span>Cloud DB Setup</span>
              </button>
            )}

            <button
              onClick={() => setShowNewCaseModal(true)}
              className="flex items-center space-x-2 btn-gold px-4 py-2.5 rounded-xl shadow-subtle text-xs sm:text-sm font-bold"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Register New Matter</span>
            </button>
          </div>
        </div>

        {/* Filter and Search */}
        <div className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-4 shadow-subtle flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-ink-400 dark:text-linen-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by client name, case caption, or jurisdiction..."
              className="w-full bg-linen-50 dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] rounded-lg pl-10 pr-4 py-2 text-xs text-ink-900 dark:text-linen-100 placeholder-ink-400 dark:placeholder-linen-400/60 focus:outline-none focus:border-brass-500 transition-colors"
            />
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="bg-linen-50 dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] rounded-lg px-3 py-2 text-ink-800 dark:text-linen-200 font-medium focus:outline-none focus:border-brass-500 cursor-pointer"
            >
              <option value="all">All Legal Domains</option>
              <option value="property_dispute">Property / Land Title</option>
              <option value="traffic">Traffic e-Challan / RTO</option>
              <option value="consumer">Consumer Dispute</option>
              <option value="cheque_bounce">Sec 138 NI Act</option>
              <option value="commercial">Commercial Dues</option>
              <option value="criminal">Criminal / FIR</option>
              <option value="family">Family Law</option>
            </select>

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="bg-linen-50 dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] rounded-lg px-3 py-2 text-ink-800 dark:text-linen-200 font-medium focus:outline-none focus:border-brass-500 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="in_review">Under Review</option>
              <option value="brief_ready">Brief Ready</option>
              <option value="filed">Filed</option>
            </select>
          </div>
        </div>

        {/* Matters Cards */}
        {filteredCases.length === 0 ? (
          <div className="bg-white dark:bg-obsidian-900 border border-dashed border-black/[0.12] dark:border-white/[0.12] rounded-2xl p-12 text-center space-y-3">
            <FolderOpen className="w-10 h-10 text-ink-400 dark:text-linen-400/60 mx-auto" />
            <h3 className="text-sm font-semibold text-ink-800 dark:text-linen-200">
              No legal matters found
            </h3>
            <p className="text-xs text-ink-500 dark:text-linen-400 max-w-sm mx-auto">
              {searchQuery || selectedType !== 'all' || selectedStatus !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'Get started by registering your first legal matter or voice brief.'}
            </p>
            <button
              onClick={() => setShowNewCaseModal(true)}
              className="mt-2 inline-flex items-center space-x-1.5 px-4 py-2 btn-gold text-xs font-bold rounded-lg shadow-subtle"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Register First Matter</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCases.map(caseItem => {
              const langPill = getLanguagePill(caseItem.clientLanguage);
              const statusBadge = getStatusBadge(caseItem.status);

              return (
                <div
                  key={caseItem.id}
                  className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] hover:border-brass-500/50 rounded-2xl p-5 shadow-subtle hover:shadow-lifted transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink-900 dark:text-linen-100 bg-linen-100 dark:bg-obsidian-850 border border-black/[0.08] dark:border-white/[0.08] px-2 py-0.5 rounded">
                        {caseItem.caseNumber}
                      </span>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${statusBadge.bg}`}>
                        {statusBadge.label}
                      </span>
                    </div>

                    <div>
                      <Link href={`/cases/${caseItem.id}`} className="block">
                        <h3 className="font-serif font-bold text-base text-ink-900 dark:text-linen-100 group-hover:text-brass-700 dark:group-hover:text-brass-300 line-clamp-2 transition-colors">
                          {caseItem.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-ink-600 dark:text-linen-400 flex items-center space-x-1 mt-1">
                        <Phone className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{caseItem.clientName} ({caseItem.clientPhone || 'WhatsApp'})</span>
                      </p>
                    </div>

                    <div className="space-y-1 text-xs text-ink-600 dark:text-linen-400">
                      <div className="flex items-center space-x-1.5 text-[11px]">
                        <Landmark className="w-3.5 h-3.5 text-ink-400 dark:text-linen-500 shrink-0" />
                        <span className="truncate">{caseItem.courtJurisdiction}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border flex items-center space-x-1 ${langPill.bg}`}>
                          <Languages className="w-3 h-3" />
                          <span>{langPill.label}</span>
                        </span>
                        {caseItem.filingDeadline && (
                          <span className="text-[11px] font-mono font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-rose-500" />
                            <span>Filing: {caseItem.filingDeadline}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                    <span className="text-[11px] text-ink-400 dark:text-linen-500 flex items-center space-x-1 font-mono">
                      <Mic className="w-3 h-3 text-brass-500" />
                      <span>Prisma Audio</span>
                    </span>

                    <Link
                      href={`/cases/${caseItem.id}`}
                      className="inline-flex items-center space-x-1.5 text-xs font-bold btn-gold px-3 py-1.5 rounded-lg shadow-xs"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* New Case Modal */}
      {showNewCaseModal && (
        <NewCaseModal
          isOpen={showNewCaseModal}
          onClose={() => setShowNewCaseModal(false)}
          onCreated={loadCases}
        />
      )}

      {/* Supabase SQL Setup Modal */}
      {showSqlModal && (
        <SupabaseSetupModal
          isOpen={showSqlModal}
          onClose={() => setShowSqlModal(false)}
          status={supabaseStatus}
          onRefreshStatus={refreshSupabaseStatus}
        />
      )}
    </div>
  );
}
