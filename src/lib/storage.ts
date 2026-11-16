// Dual-Mode Storage Layer: Supabase Database + Reactive Local Cache Fallback
import {
  Case,
  Recording,
  Transcript,
  CaseIntelligence,
  TimelineEvent,
  EvidenceItem,
  FollowUpQuestion,
  CaseBrief,
  AppSettings,
} from '@/types';
import {
  SAMPLE_CASES,
  SAMPLE_RECORDINGS,
  SAMPLE_TRANSCRIPTS,
  SAMPLE_INTELLIGENCE,
  SAMPLE_TIMELINE,
  SAMPLE_EVIDENCE,
  SAMPLE_FOLLOWUPS,
  SAMPLE_CASE_BRIEFS,
} from './sampleData';
import { getSupabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEYS = {
  CASES: 'baatsebrief_cases',
  RECORDINGS: 'baatsebrief_recordings',
  TRANSCRIPTS: 'baatsebrief_transcripts',
  INTELLIGENCE: 'baatsebrief_intelligence',
  TIMELINE: 'baatsebrief_timeline',
  EVIDENCE: 'baatsebrief_evidence',
  FOLLOWUPS: 'baatsebrief_followups',
  BRIEFS: 'baatsebrief_briefs',
  SETTINGS: 'baatsebrief_settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  gnaniApiKey: '',
  gnaniSttUrl: 'https://api.vachana.ai/stt/v3',
  gnaniTtsUrl: 'https://api.vachana.ai/api/v1/tts/inference',
  geminiApiKey: '',
  groqApiKey: '',
  openaiApiKey: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
  advocateName: 'Advocate on Record',
  lawFirmName: 'Chamber of Advocates',
  advocateBarCouncilNo: '',
};

// In-Memory state for server-side or non-window environments
let memoryStore = {
  cases: [...SAMPLE_CASES],
  recordings: { ...SAMPLE_RECORDINGS },
  transcripts: { ...SAMPLE_TRANSCRIPTS },
  intelligence: { ...SAMPLE_INTELLIGENCE },
  timeline: { ...SAMPLE_TIMELINE },
  evidence: { ...SAMPLE_EVIDENCE },
  followups: { ...SAMPLE_FOLLOWUPS },
  briefs: { ...SAMPLE_CASE_BRIEFS },
  settings: { ...DEFAULT_SETTINGS },
};

function isClient(): boolean {
  return typeof window !== 'undefined';
}

function getLocal<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.warn(`LocalStorage read error for ${key}:`, e);
    return fallback;
  }
}

function setLocal<T>(key: string, value: T): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`LocalStorage write error for ${key}:`, e);
  }
}

// Helper to run any Supabase promise with a strict 3.5s timeout to guarantee zero UI lag
async function runWithTimeout<T = any>(promiseLike: PromiseLike<T> | any, timeoutMs = 3500): Promise<any> {
  let timer: any;
  const timeout = new Promise<null>(resolve => {
    timer = setTimeout(() => resolve(null), timeoutMs);
  });
  try {
    const res = await Promise.race([Promise.resolve(promiseLike), timeout]);
    clearTimeout(timer);
    return res ?? null;
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

// -------------------------------------------------------------
// App Settings
// -------------------------------------------------------------
export function getAppSettings(): AppSettings {
  const envKey = process.env.NEXT_PUBLIC_GNANI_API_KEY || process.env.GNANI_API_KEY || '';
  const envGemini = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const envGroq = process.env.NEXT_PUBLIC_GROQ_API_KEY || process.env.GROQ_API_KEY || '';
  const envSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const envSupabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const baseSettings: AppSettings = {
    ...DEFAULT_SETTINGS,
    gnaniApiKey: envKey,
    geminiApiKey: envGemini,
    groqApiKey: envGroq,
    supabaseUrl: envSupabaseUrl,
    supabaseAnonKey: envSupabaseKey,
  };

  if (!isClient()) {
    return {
      ...baseSettings,
      ...memoryStore.settings,
      gnaniApiKey: memoryStore.settings.gnaniApiKey || envKey,
      geminiApiKey: memoryStore.settings.geminiApiKey || envGemini,
      groqApiKey: memoryStore.settings.groqApiKey || envGroq,
      supabaseUrl: memoryStore.settings.supabaseUrl || envSupabaseUrl,
      supabaseAnonKey: memoryStore.settings.supabaseAnonKey || envSupabaseKey,
    };
  }

  const stored = getLocal<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return {
    ...baseSettings,
    ...stored,
    // Prefer environment variables if present and stored is empty
    gnaniApiKey: stored.gnaniApiKey || envKey,
    geminiApiKey: stored.geminiApiKey || envGemini,
    groqApiKey: stored.groqApiKey || envGroq,
    supabaseUrl: stored.supabaseUrl || envSupabaseUrl,
    supabaseAnonKey: stored.supabaseAnonKey || envSupabaseKey,
  };
}

export function saveAppSettings(newSettings: Partial<AppSettings>): AppSettings {
  const current = getAppSettings();
  const updated = { ...current, ...newSettings };
  if (isClient()) {
    setLocal(STORAGE_KEYS.SETTINGS, updated);
  }
  memoryStore.settings = updated;
  return updated;
}

export interface ApiKeySources {
  hasEnvGnani: boolean;
  hasUserGnani: boolean;
  effectiveGnaniKey: string;
  activeGnaniSource: 'custom' | 'env' | 'none';
  hasEnvGemini: boolean;
  hasUserGemini: boolean;
  effectiveGeminiKey: string;
  activeGeminiSource: 'custom' | 'env' | 'none';
  hasEnvGroq: boolean;
  hasUserGroq: boolean;
  effectiveGroqKey: string;
  activeGroqSource: 'custom' | 'env' | 'none';
  hasEnvSupabase: boolean;
  isFreeOfflineMode: boolean;
}

export function getApiKeysInfo(): ApiKeySources {
  const envGnani = process.env.NEXT_PUBLIC_GNANI_API_KEY || process.env.GNANI_API_KEY || '';
  const envGemini = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const envGroq = process.env.NEXT_PUBLIC_GROQ_API_KEY || process.env.GROQ_API_KEY || '';
  const envSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL || '';

  let userGnani = '';
  let userGemini = '';
  let userGroq = '';

  if (isClient()) {
    const stored = getLocal<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    userGnani = (stored.gnaniApiKey && stored.gnaniApiKey.trim()) || '';
    userGemini = (stored.geminiApiKey && stored.geminiApiKey.trim()) || '';
    userGroq = (stored.groqApiKey && stored.groqApiKey.trim()) || '';
  }

  const effectiveGnani = userGnani || envGnani;
  const effectiveGemini = userGemini || envGemini;
  const effectiveGroq = userGroq || envGroq;

  const isFreeOfflineMode = !effectiveGemini && !effectiveGroq;

  return {
    hasEnvGnani: Boolean(envGnani),
    hasUserGnani: Boolean(userGnani),
    effectiveGnaniKey: effectiveGnani,
    activeGnaniSource: userGnani ? 'custom' : envGnani ? 'env' : 'none',
    hasEnvGemini: Boolean(envGemini),
    hasUserGemini: Boolean(userGemini),
    effectiveGeminiKey: effectiveGemini,
    activeGeminiSource: userGemini ? 'custom' : envGemini ? 'env' : 'none',
    hasEnvGroq: Boolean(envGroq),
    hasUserGroq: Boolean(userGroq),
    effectiveGroqKey: effectiveGroq,
    activeGroqSource: userGroq ? 'custom' : envGroq ? 'env' : 'none',
    hasEnvSupabase: Boolean(envSupabase && !envSupabase.includes('your-project')),
    isFreeOfflineMode,
  };
}

// -------------------------------------------------------------
// Cases (Dual-Mode: Supabase Cloud + Local Storage Sync)
// -------------------------------------------------------------
export async function getCases(): Promise<Case[]> {
  const localCases = getLocal<Case[]>(STORAGE_KEYS.CASES, memoryStore.cases);

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('cases').select('*').order('updated_at', { ascending: false })
      );

      if (res && !res.error && res.data) {
        if (res.data.length > 0) {
          const mapped = res.data.map(mapDbCaseToCase);
          setLocal(STORAGE_KEYS.CASES, mapped);
          memoryStore.cases = mapped;
          return mapped;
        } else if (localCases.length > 0) {
          // Supabase table is ready but empty; seed with existing sample cases
          seedSupabaseCases(supabase, localCases);
        }
      }
    } catch (err) {
      console.warn('Supabase getCases probe bypassed, using local repository:', err);
    }
  }

  return localCases;
}

async function seedSupabaseCases(supabase: any, cases: Case[]) {
  try {
    for (const c of cases.slice(0, 3)) {
      await supabase.from('cases').upsert({
        id: c.id,
        case_number: c.caseNumber,
        title: c.title,
        client_name: c.clientName,
        client_phone: c.clientPhone,
        client_language: c.clientLanguage,
        case_type: c.caseType,
        court_jurisdiction: c.courtJurisdiction,
        advocate_name: c.advocateName,
        status: c.status,
        filing_deadline: c.filingDeadline || null,
        summary: c.summary,
      });
    }
  } catch {
    // Ignore seeding error
  }
}

export async function getCaseById(id: string): Promise<Case | null> {
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('cases').select('*').eq('id', id).single()
      );
      if (res && !res.error && res.data) {
        return mapDbCaseToCase(res.data);
      }
    } catch {
      // Fallback to local
    }
  }

  const cases = await getCases();
  return cases.find(c => c.id === id) || null;
}

export async function createCase(data: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>): Promise<Case> {
  const id = `case-${Date.now()}`;
  const now = new Date().toISOString();
  const newCase: Case = {
    ...data,
    id,
    createdAt: now,
    updatedAt: now,
  };

  // 1. Instantly write to Local Storage & Memory Store (zero latency)
  const currentLocal = getLocal<Case[]>(STORAGE_KEYS.CASES, memoryStore.cases);
  const updated = [newCase, ...currentLocal.filter(c => c.id !== newCase.id)];
  setLocal(STORAGE_KEYS.CASES, updated);
  memoryStore.cases = updated;

  // 2. Synchronize to Supabase in background
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase.from('cases').insert({
        id: newCase.id,
        case_number: newCase.caseNumber,
        title: newCase.title,
        client_name: newCase.clientName,
        client_phone: newCase.clientPhone,
        client_language: newCase.clientLanguage,
        case_type: newCase.caseType,
        court_jurisdiction: newCase.courtJurisdiction,
        advocate_name: newCase.advocateName,
        status: newCase.status,
        filing_deadline: newCase.filingDeadline ? newCase.filingDeadline : null,
        summary: newCase.summary,
      })
    ).catch(err => {
      console.warn('Supabase case insertion warning:', err);
    });
  }

  return newCase;
}

export async function updateCase(id: string, updates: Partial<Case>): Promise<Case | null> {
  const currentLocal = getLocal<Case[]>(STORAGE_KEYS.CASES, memoryStore.cases);
  const index = currentLocal.findIndex(c => c.id === id);
  if (index === -1) return null;

  const updatedCase: Case = {
    ...currentLocal[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  currentLocal[index] = updatedCase;
  setLocal(STORAGE_KEYS.CASES, currentLocal);
  memoryStore.cases = currentLocal;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase
        .from('cases')
        .update({
          title: updatedCase.title,
          status: updatedCase.status,
          summary: updatedCase.summary,
          filing_deadline: updatedCase.filingDeadline ? updatedCase.filingDeadline : null,
          updated_at: updatedCase.updatedAt,
        })
        .eq('id', id)
    ).catch(err => {
      console.warn('Supabase case update warning:', err);
    });
  }

  return updatedCase;
}

// -------------------------------------------------------------
// Recordings (Dual-Mode)
// -------------------------------------------------------------
export async function getRecordingsByCaseId(caseId: string): Promise<Recording[]> {
  const allRecordings = getLocal<Record<string, Recording[]>>(STORAGE_KEYS.RECORDINGS, memoryStore.recordings);
  const localList = allRecordings[caseId] || [];

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('recordings').select('*').eq('case_id', caseId).order('uploaded_at', { ascending: false })
      );
      if (res && !res.error && res.data && res.data.length > 0) {
        const mapped: Recording[] = res.data.map((r: any) => ({
          id: r.id,
          caseId: r.case_id,
          title: r.title,
          fileName: r.file_name,
          durationSeconds: r.duration_seconds || 0,
          fileSizeBytes: r.file_size_bytes || 0,
          audioUrl: r.audio_url,
          languageHint: r.language_hint || 'indic-auto',
          speakerLabel: r.speaker_label || 'Client',
          status: r.status || 'completed',
          errorMessage: r.error_message,
          uploadedAt: r.uploaded_at,
        }));
        allRecordings[caseId] = mapped;
        setLocal(STORAGE_KEYS.RECORDINGS, allRecordings);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return localList;
}

export async function addRecording(rec: Omit<Recording, 'id' | 'uploadedAt'>): Promise<Recording> {
  const id = `rec-${Date.now()}`;
  const newRecording: Recording = {
    ...rec,
    id,
    uploadedAt: new Date().toISOString(),
  };

  const all = getLocal<Record<string, Recording[]>>(STORAGE_KEYS.RECORDINGS, memoryStore.recordings);
  const current = all[rec.caseId] || [];
  all[rec.caseId] = [newRecording, ...current];
  setLocal(STORAGE_KEYS.RECORDINGS, all);
  memoryStore.recordings = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase.from('recordings').insert({
        id: newRecording.id,
        case_id: newRecording.caseId,
        title: newRecording.title,
        file_name: newRecording.fileName,
        duration_seconds: newRecording.durationSeconds,
        file_size_bytes: newRecording.fileSizeBytes,
        audio_url: newRecording.audioUrl,
        language_hint: newRecording.languageHint,
        speaker_label: newRecording.speakerLabel,
        status: newRecording.status,
        error_message: newRecording.errorMessage,
        uploaded_at: newRecording.uploadedAt,
      })
    ).catch(err => console.warn('Supabase addRecording warning:', err));
  }

  return newRecording;
}

// -------------------------------------------------------------
// Transcripts (Dual-Mode)
// -------------------------------------------------------------
export async function getTranscriptsByCaseId(caseId: string): Promise<Transcript[]> {
  const allTranscripts = getLocal<Record<string, Transcript>>(STORAGE_KEYS.TRANSCRIPTS, memoryStore.transcripts);
  const localList = Object.values(allTranscripts).filter(t => t.caseId === caseId);

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('transcripts').select('*').eq('case_id', caseId)
      );
      if (res && !res.error && res.data && res.data.length > 0) {
        const mapped: Transcript[] = res.data.map((t: any) => ({
          id: t.id,
          recordingId: t.recording_id,
          caseId: t.case_id,
          textIndic: t.text_indic,
          textEnglish: t.text_english,
          detectedLanguage: t.detected_language,
          confidenceScore: t.confidence_score,
          wordCount: t.word_count,
          segments: t.segments || [],
          provider: t.provider || 'gnani-prisma',
          processedAt: t.processed_at,
        }));
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return localList;
}

export async function getTranscriptByRecordingId(recordingId: string): Promise<Transcript | null> {
  const allTranscripts = getLocal<Record<string, Transcript>>(STORAGE_KEYS.TRANSCRIPTS, memoryStore.transcripts);
  return allTranscripts[recordingId] || null;
}

export async function saveTranscript(transcript: Transcript): Promise<Transcript> {
  const all = getLocal<Record<string, Transcript>>(STORAGE_KEYS.TRANSCRIPTS, memoryStore.transcripts);
  all[transcript.recordingId] = transcript;
  setLocal(STORAGE_KEYS.TRANSCRIPTS, all);
  memoryStore.transcripts = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase.from('transcripts').upsert({
        id: transcript.id,
        recording_id: transcript.recordingId,
        case_id: transcript.caseId,
        text_indic: transcript.textIndic,
        text_english: transcript.textEnglish,
        detected_language: transcript.detectedLanguage,
        confidence_score: transcript.confidenceScore,
        word_count: transcript.wordCount,
        segments: transcript.segments,
        provider: transcript.provider,
        processed_at: transcript.processedAt,
      })
    ).catch(err => console.warn('Supabase saveTranscript warning:', err));
  }

  return transcript;
}

// -------------------------------------------------------------
// Case Intelligence (Dual-Mode)
// -------------------------------------------------------------
export async function getCaseIntelligence(caseId: string): Promise<CaseIntelligence | null> {
  const all = getLocal<Record<string, CaseIntelligence>>(STORAGE_KEYS.INTELLIGENCE, memoryStore.intelligence);
  const localIntel = all[caseId] || null;

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('case_intelligence').select('*').eq('case_id', caseId).single()
      );
      if (res && !res.error && res.data) {
        const d = res.data;
        const mapped: CaseIntelligence = {
          id: d.id,
          caseId: d.case_id,
          caseTitle: d.case_title || '',
          legalClassification: d.legal_classification || '',
          actsAndSections: d.acts_and_sections || [],
          narrativeSummary: d.narrative_summary || '',
          facts: d.facts || [],
          parties: d.parties || [],
          criticalDates: d.critical_dates || [],
          financialClaims: d.financial_claims || [],
          legalStrengths: d.legal_strengths || [],
          legalWeaknesses: d.legal_weaknesses || [],
          recommendedStrategy: d.recommended_strategy || '',
          generatedAt: d.generated_at,
        };
        all[caseId] = mapped;
        setLocal(STORAGE_KEYS.INTELLIGENCE, all);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return localIntel;
}

export async function saveCaseIntelligence(intelligence: CaseIntelligence): Promise<void> {
  const all = getLocal<Record<string, CaseIntelligence>>(STORAGE_KEYS.INTELLIGENCE, memoryStore.intelligence);
  all[intelligence.caseId] = intelligence;
  setLocal(STORAGE_KEYS.INTELLIGENCE, all);
  memoryStore.intelligence = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase.from('case_intelligence').upsert({
        id: intelligence.id || `intel-${intelligence.caseId}`,
        case_id: intelligence.caseId,
        legal_classification: intelligence.legalClassification,
        acts_and_sections: intelligence.actsAndSections,
        narrative_summary: intelligence.narrativeSummary,
        facts: intelligence.facts,
        parties: intelligence.parties,
        critical_dates: intelligence.criticalDates,
        financial_claims: intelligence.financialClaims,
        legal_strengths: intelligence.legalStrengths,
        legal_weaknesses: intelligence.legalWeaknesses,
        recommended_strategy: intelligence.recommendedStrategy,
        generated_at: intelligence.generatedAt,
      })
    ).catch(err => console.warn('Supabase saveCaseIntelligence warning:', err));
  }
}

// -------------------------------------------------------------
// Timeline Events (Dual-Mode)
// -------------------------------------------------------------
export async function getTimelineEvents(caseId: string): Promise<TimelineEvent[]> {
  const all = getLocal<Record<string, TimelineEvent[]>>(STORAGE_KEYS.TIMELINE, memoryStore.timeline);
  const events = all[caseId] || [];

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('timeline_events').select('*').eq('case_id', caseId).order('event_date', { ascending: true })
      );
      if (res && !res.error && res.data && res.data.length > 0) {
        const mapped: TimelineEvent[] = res.data.map((e: any) => ({
          id: e.id,
          caseId: e.case_id,
          date: e.event_date,
          time: e.event_time,
          title: e.title,
          description: e.description || '',
          category: e.category || 'other',
          sourceRecordingTitle: e.source_recording_title,
          isDisputed: Boolean(e.is_disputed),
          verifiedByDocument: e.verified_by_document,
        }));
        all[caseId] = mapped;
        setLocal(STORAGE_KEYS.TIMELINE, all);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export async function saveTimelineEvents(caseId: string, events: TimelineEvent[]): Promise<void> {
  const all = getLocal<Record<string, TimelineEvent[]>>(STORAGE_KEYS.TIMELINE, memoryStore.timeline);
  all[caseId] = events;
  setLocal(STORAGE_KEYS.TIMELINE, all);
  memoryStore.timeline = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      Promise.all(
        events.map(ev =>
          supabase.from('timeline_events').upsert({
            id: ev.id,
            case_id: ev.caseId,
            event_date: ev.date,
            event_time: ev.time,
            title: ev.title,
            description: ev.description,
            category: ev.category,
            source_recording_title: ev.sourceRecordingTitle,
            is_disputed: ev.isDisputed,
            verified_by_document: ev.verifiedByDocument,
          })
        )
      )
    ).catch(err => console.warn('Supabase saveTimelineEvents warning:', err));
  }
}

export async function addTimelineEvent(event: Omit<TimelineEvent, 'id'>): Promise<TimelineEvent> {
  const id = `tl-${Date.now()}`;
  const newEvent: TimelineEvent = { ...event, id };
  const current = await getTimelineEvents(event.caseId);
  const updated = [...current, newEvent];
  await saveTimelineEvents(event.caseId, updated);
  return newEvent;
}

// -------------------------------------------------------------
// Evidence Items (Dual-Mode)
// -------------------------------------------------------------
export async function getEvidenceItems(caseId: string): Promise<EvidenceItem[]> {
  const all = getLocal<Record<string, EvidenceItem[]>>(STORAGE_KEYS.EVIDENCE, memoryStore.evidence);
  const items = all[caseId] || [];

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('evidence_items').select('*').eq('case_id', caseId)
      );
      if (res && !res.error && res.data && res.data.length > 0) {
        const mapped: EvidenceItem[] = res.data.map((e: any) => ({
          id: e.id,
          caseId: e.case_id,
          title: e.title,
          category: e.category,
          status: e.status || 'pending',
          importance: e.importance || 'high',
          legalRelevance: e.legal_relevance || '',
          suggestedSource: e.suggested_source || '',
          documentUrl: e.document_url,
          notes: e.notes,
        }));
        all[caseId] = mapped;
        setLocal(STORAGE_KEYS.EVIDENCE, all);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return items;
}

export async function saveEvidenceItems(caseId: string, items: EvidenceItem[]): Promise<void> {
  const all = getLocal<Record<string, EvidenceItem[]>>(STORAGE_KEYS.EVIDENCE, memoryStore.evidence);
  all[caseId] = items;
  setLocal(STORAGE_KEYS.EVIDENCE, all);
  memoryStore.evidence = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      Promise.all(
        items.map(item =>
          supabase.from('evidence_items').upsert({
            id: item.id,
            case_id: item.caseId,
            title: item.title,
            category: item.category,
            status: item.status,
            importance: item.importance,
            legal_relevance: item.legalRelevance,
            suggested_source: item.suggestedSource,
            document_url: item.documentUrl,
            notes: item.notes,
          })
        )
      )
    ).catch(err => console.warn('Supabase saveEvidenceItems warning:', err));
  }
}

export async function updateEvidenceStatus(
  caseId: string,
  itemId: string,
  status: EvidenceItem['status']
): Promise<void> {
  const items = await getEvidenceItems(caseId);
  const updated = items.map(item => (item.id === itemId ? { ...item, status } : item));
  await saveEvidenceItems(caseId, updated);
}

// -------------------------------------------------------------
// Follow-Up Questions (Dual-Mode)
// -------------------------------------------------------------
export async function getFollowUpQuestions(caseId: string): Promise<FollowUpQuestion[]> {
  const all = getLocal<Record<string, FollowUpQuestion[]>>(STORAGE_KEYS.FOLLOWUPS, memoryStore.followups);
  const localList = all[caseId] || [];

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('follow_up_questions').select('*').eq('case_id', caseId).order('question_number', { ascending: true })
      );
      if (res && !res.error && res.data && res.data.length > 0) {
        const mapped: FollowUpQuestion[] = res.data.map((q: any) => ({
          id: q.id,
          caseId: q.case_id,
          questionNumber: q.question_number,
          questionTextEnglish: q.question_text_english,
          questionTextLocal: q.question_text_local,
          language: q.language || 'hi-IN',
          category: q.category || 'statutory_gap',
          rationale: q.rationale || '',
          ttsAudioUrl: q.tts_audio_url,
          ttsStatus: q.tts_status || 'idle',
          clientAnswer: q.client_answer,
          resolved: Boolean(q.resolved),
        }));
        all[caseId] = mapped;
        setLocal(STORAGE_KEYS.FOLLOWUPS, all);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return localList;
}

export async function saveFollowUpQuestions(caseId: string, questions: FollowUpQuestion[]): Promise<void> {
  const all = getLocal<Record<string, FollowUpQuestion[]>>(STORAGE_KEYS.FOLLOWUPS, memoryStore.followups);
  all[caseId] = questions;
  setLocal(STORAGE_KEYS.FOLLOWUPS, all);
  memoryStore.followups = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      Promise.all(
        questions.map(q =>
          supabase.from('follow_up_questions').upsert({
            id: q.id,
            case_id: q.caseId,
            question_number: q.questionNumber,
            question_text_english: q.questionTextEnglish,
            question_text_local: q.questionTextLocal,
            language: q.language,
            category: q.category,
            rationale: q.rationale,
            tts_audio_url: q.ttsAudioUrl,
            tts_status: q.ttsStatus,
            client_answer: q.clientAnswer,
            resolved: q.resolved,
          })
        )
      )
    ).catch(err => console.warn('Supabase saveFollowUpQuestions warning:', err));
  }
}

export async function updateFollowUpQuestion(
  caseId: string,
  questionId: string,
  updates: Partial<FollowUpQuestion>
): Promise<void> {
  const questions = await getFollowUpQuestions(caseId);
  const updated = questions.map(q => (q.id === questionId ? { ...q, ...updates } : q));
  await saveFollowUpQuestions(caseId, updated);
}

// -------------------------------------------------------------
// Case Brief (Dual-Mode)
// -------------------------------------------------------------
export async function getCaseBrief(caseId: string): Promise<CaseBrief | null> {
  const all = getLocal<Record<string, CaseBrief>>(STORAGE_KEYS.BRIEFS, memoryStore.briefs);
  const localBrief = all[caseId] || null;

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    try {
      const res = await runWithTimeout(
        supabase.from('case_briefs').select('*').eq('case_id', caseId).single()
      );
      if (res && !res.error && res.data) {
        const b = res.data;
        const mapped: CaseBrief = {
          id: b.id,
          caseId: b.case_id,
          caseNumber: b.case_number,
          courtHeading: b.court_heading,
          caseCaption: b.case_caption,
          summaryOfMatter: b.summary_of_matter || '',
          chronologicalTimeline: await getTimelineEvents(caseId),
          materialFacts: [],
          evidenceIndex: await getEvidenceItems(caseId),
          missingGapsAndQuestions: await getFollowUpQuestions(caseId),
          prayerAndReliefSought: b.prayer_and_relief_sought || '',
          advocateNotes: b.advocate_notes || '',
          generatedAt: b.generated_at,
          updatedAt: b.updated_at,
        };
        all[caseId] = mapped;
        setLocal(STORAGE_KEYS.BRIEFS, all);
        return mapped;
      }
    } catch {
      // Fallback to local
    }
  }

  return localBrief;
}

export async function saveCaseBrief(brief: CaseBrief): Promise<void> {
  const all = getLocal<Record<string, CaseBrief>>(STORAGE_KEYS.BRIEFS, memoryStore.briefs);
  all[brief.caseId] = brief;
  setLocal(STORAGE_KEYS.BRIEFS, all);
  memoryStore.briefs = all;

  // Sync to Supabase
  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured()) {
    runWithTimeout(
      supabase.from('case_briefs').upsert({
        id: brief.id,
        case_id: brief.caseId,
        case_number: brief.caseNumber,
        court_heading: brief.courtHeading,
        case_caption: brief.caseCaption,
        summary_of_matter: brief.summaryOfMatter,
        prayer_and_relief_sought: brief.prayerAndReliefSought,
        advocate_notes: brief.advocateNotes,
        generated_at: brief.generatedAt,
        updated_at: brief.updatedAt,
      })
    ).catch(err => console.warn('Supabase saveCaseBrief warning:', err));
  }
}

// DB Row Mapper
function mapDbCaseToCase(row: any): Case {
  return {
    id: row.id,
    caseNumber: row.case_number,
    title: row.title,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    clientLanguage: row.client_language,
    caseType: row.case_type,
    courtJurisdiction: row.court_jurisdiction,
    advocateName: row.advocate_name,
    status: row.status,
    filingDeadline: row.filing_deadline,
    summary: row.summary,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
