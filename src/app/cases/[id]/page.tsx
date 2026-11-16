'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Scale,
  Mic,
  FileText,
  Calendar,
  AlertTriangle,
  FileCheck,
  Volume2,
  Download,
  ArrowLeft,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
  Phone,
  Landmark,
  Languages,
  Plus,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import AudioUploader from '@/components/AudioUploader';
import AudioPlayer from '@/components/AudioPlayer';
import TranscriptViewer from '@/components/TranscriptViewer';
import CaseTimeline from '@/components/CaseTimeline';
import MissingInfoGaps from '@/components/MissingInfoGaps';
import VoiceFollowUp from '@/components/VoiceFollowUp';
import EvidenceChecklist from '@/components/EvidenceChecklist';
import CaseBriefView from '@/components/CaseBriefView';
import {
  getCaseById,
  getRecordingsByCaseId,
  getTranscriptsByCaseId,
  getCaseIntelligence,
  getTimelineEvents,
  getEvidenceItems,
  getFollowUpQuestions,
  getCaseBrief,
  saveCaseIntelligence,
  saveTimelineEvents,
  saveEvidenceItems,
  saveFollowUpQuestions,
  getAppSettings,
} from '@/lib/storage';
import {
  Case,
  Recording,
  Transcript,
  CaseIntelligence,
  TimelineEvent,
  EvidenceItem,
  FollowUpQuestion,
  CaseBrief,
} from '@/types';
import { useAuth } from '@/lib/authContext';

export default function CaseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const caseId = params.id as string;

  const [caseInfo, setCaseInfo] = useState<Case | null>(null);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [selectedRecordingId, setSelectedRecordingId] = useState<string | null>(null);
  const [intelligence, setIntelligence] = useState<CaseIntelligence | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpQuestion[]>([]);
  const [brief, setBrief] = useState<CaseBrief | null>(null);

  const [activeTab, setActiveTab] = useState<
    'audio' | 'intelligence' | 'timeline' | 'gaps_evidence' | 'voice_followup' | 'brief'
  >('audio');

  const [loading, setLoading] = useState(true);
  const [runningAI, setRunningAI] = useState(false);
  const [audioSeekTime, setAudioSeekTime] = useState<number | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);

  // Load Case Data
  const loadCaseData = async () => {
    try {
      setLoading(true);
      const c = await getCaseById(caseId);
      if (!c) {
        setCaseInfo(null);
        setLoading(false);
        return;
      }
      setCaseInfo(c);

      const recs = await getRecordingsByCaseId(caseId);
      setRecordings(recs);
      if (recs.length > 0 && !selectedRecordingId) {
        setSelectedRecordingId(recs[0].id);
      }

      const trans = await getTranscriptsByCaseId(caseId);
      setTranscripts(trans);

      const intel = await getCaseIntelligence(caseId);
      setIntelligence(intel);

      const tl = await getTimelineEvents(caseId);
      setTimeline(tl);

      const ev = await getEvidenceItems(caseId);
      setEvidence(ev);

      const fu = await getFollowUpQuestions(caseId);
      setFollowUps(fu);

      const br = await getCaseBrief(caseId);
      setBrief(br);
    } catch (err) {
      console.error('Error loading case data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (caseId) {
      loadCaseData();
    }
  }, [caseId]);

  // Run or Re-run AI Case Intelligence on all transcripts
  const handleRunCaseIntelligence = async () => {
    if (!caseInfo || transcripts.length === 0) return;

    setRunningAI(true);
    try {
      const settings = getAppSettings();
      const res = await fetch('/api/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseInfo,
          transcripts,
          geminiApiKey: settings.geminiApiKey,
        }),
      });

      if (!res.ok) throw new Error('Failed to run AI intelligence');

      const { data } = await res.json();
      setIntelligence(data.intelligence);
      setTimeline(data.timeline);
      setEvidence(data.evidence);
      setFollowUps(data.followUps);

      // Save in repository
      await saveCaseIntelligence(data.intelligence);
      await saveTimelineEvents(caseId, data.timeline);
      await saveEvidenceItems(caseId, data.evidence);
      await saveFollowUpQuestions(caseId, data.followUps);

      setActiveTab('intelligence');
    } catch (err) {
      console.error('Error extracting intelligence:', err);
    } finally {
      setRunningAI(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="flex items-center space-x-3 text-ink-700 dark:text-linen-200 font-medium">
            <Loader2 className="w-6 h-6 animate-spin text-brass-500" />
            <span>Loading case intelligence & audio recordings...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!caseInfo) {
    return (
      <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 text-ink-900 dark:text-linen-100 flex flex-col transition-colors">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
          <AlertTriangle className="w-12 h-12 text-rose-500 mb-1" />
          <h2 className="text-xl font-bold font-serif text-ink-900 dark:text-linen-100">Case Matter Not Found</h2>
          <p className="text-xs text-ink-500 dark:text-linen-400 max-w-sm">
            The requested legal matter does not exist in your Case Vault or was removed.
          </p>
          <Link
            href="/cases"
            className="px-4 py-2 btn-gold rounded-lg text-xs font-bold transition-all shadow-xs"
          >
            Return to Case Vault
          </Link>
        </div>
      </div>
    );
  }

  const selectedRecording = recordings.find(r => r.id === selectedRecordingId) || recordings[0];
  const selectedTranscript = transcripts.find(t => t.recordingId === selectedRecording?.id) || transcripts[0] || null;

  return (
    <div className="min-h-screen bg-linen-50 dark:bg-obsidian-950 text-ink-900 dark:text-linen-100 flex flex-col selection:bg-brass-500 selection:text-obsidian-950 transition-colors duration-200">
      <Navbar onCaseCreated={loadCaseData} />

      {/* Case Header Banner */}
      <div className="bg-obsidian-950 text-linen-100 border-b border-black/[0.08] dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-linen-400 font-mono">
            <Link href="/" className="hover:text-brass-300 flex items-center space-x-1 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>
            <span>/</span>
            <span className="text-linen-200 font-mono">{caseInfo.caseNumber}</span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-brass-400 bg-brass-500/15 border border-brass-500/30 px-2 py-0.5 rounded">
                  {caseInfo.caseNumber}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded uppercase font-mono bg-obsidian-850 text-linen-300 border border-white/10">
                  {caseInfo.caseType.replace('_', ' ')}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded uppercase font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {caseInfo.status.replace('_', ' ')}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-serif font-bold text-linen-50 tracking-tight">
                {caseInfo.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-linen-300/80 pt-1">
                <span className="flex items-center space-x-1.5">
                  <Landmark className="w-3.5 h-3.5 text-brass-400" />
                  <span>{caseInfo.courtJurisdiction}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {caseInfo.clientName} ({caseInfo.clientPhone || 'No phone'})
                  </span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Languages className="w-3.5 h-3.5 text-brass-400" />
                  <span>Client Language: {caseInfo.clientLanguage}</span>
                </span>
                {caseInfo.filingDeadline && (
                  <span className="flex items-center space-x-1.5 text-rose-300 font-mono font-semibold">
                    <Clock className="w-3.5 h-3.5 text-rose-400" />
                    <span>Target Filing: {caseInfo.filingDeadline}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Quick Action: Re-run AI Reasoning */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRunCaseIntelligence}
                disabled={runningAI || transcripts.length === 0}
                className="flex items-center space-x-2 btn-gold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-subtle font-bold disabled:opacity-50"
              >
                {runningAI ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-obsidian-950" />
                    <span>Extracting Case Intelligence...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-obsidian-950" />
                    <span>Run AI Case Intelligence</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto pt-3 border-t border-white/10 text-xs sm:text-sm">
            <button
              onClick={() => setActiveTab('audio')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'audio'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>Voice Notes & Transcripts ({recordings.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('intelligence')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'intelligence'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Case Intelligence & Facts</span>
            </button>

            <button
              onClick={() => setActiveTab('timeline')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'timeline'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Timeline ({timeline.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('gaps_evidence')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'gaps_evidence'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>Gaps & Evidence Checklist</span>
            </button>

            <button
              onClick={() => setActiveTab('voice_followup')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'voice_followup'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>AI Voice Follow-up (Gnani Timbre)</span>
            </button>

            <button
              onClick={() => setActiveTab('brief')}
              className={`px-3.5 py-2 font-semibold rounded-lg flex items-center space-x-2 whitespace-nowrap transition-colors ${
                activeTab === 'brief'
                  ? 'bg-brass-500 text-obsidian-950 font-bold shadow-xs'
                  : 'text-linen-400 hover:text-linen-100 hover:bg-obsidian-850'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Case Brief & Court PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full flex-1">
        {/* TAB 1: AUDIO & TRANSCRIPTS */}
        {activeTab === 'audio' && (
          <div className="space-y-6">
            <AudioUploader
              caseId={caseId}
              defaultLanguage={caseInfo.clientLanguage}
              onUploadComplete={(rec, trans) => {
                setRecordings(prev => [rec, ...prev]);
                setTranscripts(prev => [trans, ...prev]);
                setSelectedRecordingId(rec.id);
              }}
            />

            {/* Recordings List & Transcript Synchronizer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Recordings Carousel / List (4 cols) */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider">
                    Audio Recordings ({recordings.length})
                  </h3>
                  <span className="text-[11px] text-stone-400">Select to inspect</span>
                </div>

                {recordings.length === 0 ? (
                  <p className="text-xs text-stone-400 py-4">No audio files uploaded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {recordings.map(rec => {
                      const isSelected = rec.id === selectedRecording?.id;
                      return (
                        <div
                          key={rec.id}
                          onClick={() => setSelectedRecordingId(rec.id)}
                          className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 shadow-xs ring-1 ring-amber-300 dark:ring-amber-600'
                              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                              {rec.speakerLabel}
                            </span>
                            <span className="text-[10px] font-mono bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-1.5 py-0.5 rounded">
                              {rec.languageHint}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">{rec.fileName}</p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-stone-400">
                            <span>{Math.floor(rec.durationSeconds / 60)}m {rec.durationSeconds % 60}s</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center space-x-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Prisma Transcribed</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Audio player card for active recording */}
                {selectedRecording && (
                  <div className="pt-2">
                    <AudioPlayer
                      key={selectedRecording.id}
                      src={selectedRecording.audioUrl}
                      title={selectedRecording.title}
                      speaker={selectedRecording.speakerLabel}
                      durationSeconds={selectedRecording.durationSeconds}
                      seekTo={audioSeekTime}
                      onTimeUpdate={setAudioCurrentTime}
                    />
                  </div>
                )}
              </div>

              {/* Right: Transcript Viewer (8 cols) */}
              <div className="lg:col-span-8">
                <TranscriptViewer
                  transcript={selectedTranscript}
                  activeSecond={audioCurrentTime}
                  onSegmentClick={startSec => setAudioSeekTime(startSec)}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CASE INTELLIGENCE & FACTS */}
        {activeTab === 'intelligence' && (
          <div className="space-y-6">
            {!intelligence ? (
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-8 text-center space-y-3">
                <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Case Intelligence Not Yet Generated</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                  Click the button below to extract material facts, involved parties, critical dates, and statutory sections from client transcripts.
                </p>
                <button
                  onClick={handleRunCaseIntelligence}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 font-bold text-stone-950 text-xs rounded-lg shadow-xs"
                >
                  Generate Intelligence Now
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Legal Classification Banner */}
                <div className="bg-stone-900 dark:bg-stone-900/90 text-stone-100 rounded-xl p-5 border border-stone-800 shadow-xs">
                  <div className="flex items-center space-x-2 text-xs text-amber-400 font-mono uppercase tracking-wider mb-1">
                    <Scale className="w-4 h-4" />
                    <span>Legal Matter Classification</span>
                  </div>
                  <h2 className="text-lg font-serif font-bold text-stone-50">
                    {intelligence.legalClassification}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {intelligence.actsAndSections.map((act, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-stone-800 border border-stone-700 text-stone-200 px-2.5 py-1 rounded-md"
                      >
                        {act}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Narrative Summary */}
                <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs space-y-2">
                  <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Executive Case Synopsis (From Transcripts)
                  </h3>
                  <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed font-serif">
                    {intelligence.narrativeSummary}
                  </p>
                </div>

                {/* Material Facts Grid */}
                <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs space-y-4">
                  <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Material Facts (Admitted vs Disputed)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {intelligence.facts.map((fact, idx) => (
                      <div
                        key={fact.id || idx}
                        className={`p-3.5 rounded-xl border ${
                          fact.category === 'critical'
                            ? 'bg-rose-50/50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900/50'
                            : fact.category === 'admitted'
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/50'
                            : 'bg-stone-50 dark:bg-stone-850/60 border-stone-200 dark:border-stone-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100">
                            {fact.category}
                          </span>
                          <span className="text-[11px] text-stone-400">
                            Confidence: {Math.round(fact.confidence * 100)}%
                          </span>
                        </div>
                        <p className="text-xs text-stone-900 dark:text-stone-100 leading-relaxed mt-1">{fact.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Involved Parties & Financial Quantum */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Parties */}
                  <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                      Parties & Key Witnesses
                    </h3>
                    <div className="space-y-2.5">
                      {intelligence.parties.map((p, idx) => (
                        <div key={idx} className="p-3 bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{p.name}</span>
                            <span className="text-[10px] bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-semibold px-2 py-0.5 rounded uppercase">
                              {p.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1">{p.relation}</p>
                          {p.details && <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">{p.details}</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Claims */}
                  <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs space-y-3">
                    <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                      Financial Consideration & Claims
                    </h3>
                    <div className="space-y-2.5">
                      {intelligence.financialClaims.map((claim, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 rounded-lg flex items-center justify-between"
                        >
                          <div>
                            <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">{claim.item}</p>
                            <span className="text-[10px] text-stone-400">
                              {claim.disputed ? 'Disputed by opposite party' : 'Admitted debt / sum'}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-sm text-stone-950 dark:text-stone-100 bg-white dark:bg-stone-800 px-2.5 py-1 rounded border border-stone-200 dark:border-stone-700">
                            {claim.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Strengths & Strategic Recommendations */}
                <div className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 rounded-xl p-6 space-y-3">
                  <h3 className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Advocate Strategy Recommendations:</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 font-serif leading-relaxed">
                    {intelligence.recommendedStrategy}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TIMELINE */}
        {activeTab === 'timeline' && (
          <CaseTimeline
            caseId={caseId}
            events={timeline}
            onEventAdded={ev => setTimeline(prev => [...prev, ev])}
          />
        )}

        {/* TAB 4: GAPS & EVIDENCE CHECKLIST */}
        {activeTab === 'gaps_evidence' && (
          <div className="space-y-6">
            <MissingInfoGaps
              questions={followUps}
              onSelectQuestionForVoice={q => {
                setActiveTab('voice_followup');
              }}
              onResolveQuestion={async qId => {
                const updated = followUps.map(q => (q.id === qId ? { ...q, resolved: true } : q));
                setFollowUps(updated);
                await saveFollowUpQuestions(caseId, updated);
              }}
            />

            <EvidenceChecklist
              caseId={caseId}
              items={evidence}
              onItemsUpdated={items => setEvidence(items)}
            />
          </div>
        )}

        {/* TAB 5: AI VOICE FOLLOW-UP */}
        {activeTab === 'voice_followup' && (
          <VoiceFollowUp
            caseId={caseId}
            clientName={caseInfo.clientName}
            clientPhone={caseInfo.clientPhone}
            questions={followUps}
            onQuestionUpdated={loadCaseData}
          />
        )}

        {/* TAB 6: CASE BRIEF & COURT PDF */}
        {activeTab === 'brief' && (
          <CaseBriefView
            caseInfo={caseInfo}
            intelligence={intelligence}
            timeline={timeline}
            evidence={evidence}
            followUps={followUps}
            existingBrief={brief}
          />
        )}
      </main>
    </div>
  );
}

