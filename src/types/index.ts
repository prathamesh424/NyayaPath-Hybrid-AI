// Types for LegalTalk & BaatSeBrief Voice-First LegalTech Platform

export type LanguageCode =
  | 'indic-auto'
  | 'hi-IN' // Hindi (हिन्दी)
  | 'mr-IN' // Marathi (मराठी)
  | 'en-IN' // Indian English / Hinglish
  | 'gu-IN' // Gujarati (ગુજરાતી)
  | 'bn-IN' // Bengali (বাংলা)
  | 'ta-IN' // Tamil (தமிழ்)
  | 'te-IN' // Telugu (తెలుగు)
  | 'kn-IN' // Kannada (ಕನ್ನಡ)
  | 'ml-IN' // Malayalam (മലയാളം)
  | 'pa-IN' // Punjabi (ਪੰਜਾਬੀ)
  | 'or-IN' // Odia (ଓଡ଼ିଆ)
  | 'as-IN' // Assamese (অসমীয়া)
  | 'ur-IN'; // Urdu (اُردُو)

export type CaseType = 
  | 'cheque_bounce'     // Section 138 NI Act
  | 'property_dispute'  // Land / Title / Tenancy
  | 'commercial'        // Recovery of Dues / Contract Breach
  | 'criminal'          // FIR / Bail / BNS / IPC
  | 'family'            // Matrimonial / Domestic / Maintenance
  | 'consumer'          // Consumer Protection
  | 'traffic'           // Motor Vehicles Act / e-Challan / RTO
  | 'other';

export type CaseStatus = 'active' | 'in_review' | 'brief_ready' | 'filed' | 'closed';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  lawFirm: string;
  barCouncilNo: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Case {
  id: string;
  userId?: string;
  caseNumber: string;
  title: string;
  clientName: string;
  clientPhone?: string;
  clientLanguage: LanguageCode;
  caseType: CaseType;
  courtJurisdiction: string;
  advocateName: string;
  status: CaseStatus;
  filingDeadline?: string;
  summary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Recording {
  id: string;
  caseId: string;
  title: string;
  fileName: string;
  durationSeconds: number;
  fileSizeBytes: number;
  audioUrl?: string;
  languageHint: LanguageCode;
  speakerLabel: string;
  status: 'uploaded' | 'transcribing' | 'completed' | 'error';
  errorMessage?: string;
  uploadedAt: string;
}

export interface TranscriptSegment {
  speaker: string;
  start: number;
  end: number;
  text: string;
  textEnglish?: string;
}

export interface Transcript {
  id: string;
  recordingId: string;
  caseId: string;
  textIndic: string;
  textEnglish?: string;
  detectedLanguage: string;
  confidenceScore: number;
  wordCount: number;
  segments: TranscriptSegment[];
  processedAt: string;
  provider: 'gnani-prisma' | 'sample-high-fidelity';
}

export interface LegalFact {
  id: string;
  text: string;
  category: 'admitted' | 'disputed' | 'critical' | 'procedural';
  sourceRecordingTitle?: string;
  confidence: number;
}

export interface PartyInvolved {
  id: string;
  name: string;
  role: 'complainant' | 'accused' | 'petitioner' | 'respondent' | 'witness' | 'advocate' | 'mediator' | 'third_party';
  alias?: string;
  relation: string;
  contact?: string;
  details: string;
}

export interface CriticalDate {
  id: string;
  date: string;
  description: string;
  isStatutoryDeadline: boolean;
  legalSignificance: string;
}

export interface FinancialClaim {
  id: string;
  item: string;
  amount: string;
  disputed: boolean;
  dueDate?: string;
  notes?: string;
}

export interface CaseIntelligence {
  id: string;
  caseId: string;
  caseTitle: string;
  legalClassification: string;
  actsAndSections: string[];
  narrativeSummary: string;
  facts: LegalFact[];
  parties: PartyInvolved[];
  criticalDates: CriticalDate[];
  financialClaims: FinancialClaim[];
  legalStrengths: string[];
  legalWeaknesses: string[];
  recommendedStrategy: string;
  generatedAt: string;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  date: string;
  time?: string;
  title: string;
  description: string;
  category: 'agreement' | 'payment' | 'default' | 'notice' | 'police' | 'threat' | 'hearing' | 'dispute' | 'other';
  sourceRecordingTitle?: string;
  isDisputed: boolean;
  verifiedByDocument?: string;
}

export interface EvidenceItem {
  id: string;
  caseId: string;
  title: string;
  category: 'mandatory' | 'corroborative' | 'financial' | 'property' | 'digital';
  status: 'collected' | 'pending' | 'missing_critical';
  importance: 'critical' | 'high' | 'medium';
  legalRelevance: string;
  suggestedSource: string;
  documentUrl?: string;
  collectedAt?: string;
  notes?: string;
}

export interface FollowUpQuestion {
  id: string;
  caseId: string;
  questionNumber: number;
  questionTextEnglish: string;
  questionTextLocal: string;
  language: LanguageCode;
  category: 'statutory_gap' | 'contradiction' | 'evidence_missing' | 'timeline_clarity';
  rationale: string;
  ttsAudioUrl?: string;
  ttsStatus: 'idle' | 'generating' | 'ready' | 'error';
  clientAnswer?: string;
  resolved: boolean;
}

export interface CaseBrief {
  id: string;
  caseId: string;
  caseNumber: string;
  courtHeading: string;
  caseCaption: string;
  summaryOfMatter: string;
  chronologicalTimeline: TimelineEvent[];
  materialFacts: LegalFact[];
  evidenceIndex: EvidenceItem[];
  missingGapsAndQuestions: FollowUpQuestion[];
  prayerAndReliefSought: string;
  advocateNotes: string;
  generatedAt: string;
  updatedAt: string;
}

export interface AppSettings {
  gnaniApiKey: string;
  gnaniSttUrl: string;
  gnaniTtsUrl: string;
  geminiApiKey: string;
  groqApiKey?: string;
  openaiApiKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  advocateName: string;
  lawFirmName: string;
  advocateBarCouncilNo: string;
  advocatePhone?: string;
}

// Interactive Voice Case Intake Session
export interface VoiceIntakeTurn {
  id: string;
  speaker: 'client' | 'advocate' | 'ai_assistant';
  text: string;
  textEnglish?: string;
  audioUrl?: string;
  timestamp: string;
  confidence?: number;
}

export interface VoiceIntakeSession {
  id: string;
  caseId?: string;
  title: string;
  clientName: string;
  clientPhone?: string;
  clientLanguage: LanguageCode;
  caseType: CaseType;
  courtJurisdiction: string;
  status: 'active' | 'completed';
  turns: VoiceIntakeTurn[];
  extractedFacts: Array<{ id: string; text: string; category: string }>;
  extractedDates: Array<{ date: string; description: string }>;
  identifiedAmounts: string[];
  detectedGaps: Array<{ id: string; question: string; questionLocal: string; language: string; isAnswered: boolean; answer?: string }>;
  createdAt: string;
  updatedAt: string;
}

// ========================================================
// LegalTalk Citizen-Facing Legal Guidance & Notice Models
// ========================================================

export interface DocumentClauseItem {
  clauseTitle: string;
  originalSnippet?: string;
  plainMeaning: string;
  plainMeaningLocal: string;
  risk: 'danger' | 'caution' | 'ok';
}

export interface NoticeExplanation {
  id: string;
  title: string;
  noticeType: string;
  sender: string;
  recipient: string;
  dateOfNotice?: string;
  claimedAmount?: string;
  statutoryDeadline: string;
  urgencyLevel: 'critical' | 'high' | 'medium';
  keyDemands: string[];
  plainLanguageSummary: string;
  plainLanguageSummaryLocal: string;
  whatHappensIfIgnored: string;
  whatYouShouldDoNow: string[];
  whatYouShouldNeverDo: string[];
  recommendedQuestionsForAdvocate: string[];
  actsImplicated: string[];
  // Expanded for Contracts, Leases, Employment, Loans:
  docCategory?: 'notice' | 'rental_agreement' | 'employment_contract' | 'loan_agreement' | 'commercial_contract';
  confusingClauses?: DocumentClauseItem[];
  potentialRisks?: string[];
  yourObligations?: string[];
  questionsBeforeSigning?: string[];
}

export interface LawyerMeetingPrepKit {
  caseTitle: string;
  caseType: CaseType;
  summaryInPlainWords: string;
  keyQuestionsToAskLawyer: Array<{
    question: string;
    questionHindiOrMarathi: string;
    whyThisMatters: string;
  }>;
  documentsToCarry: Array<{
    name: string;
    mandatory: boolean;
    whyNeeded: string;
  }>;
  stepByStepActionPlan: Array<{
    phase: string;
    timeline: string;
    actions: string[];
  }>;
  hearingPreparationTips: string[];
  estimatedCostAndFeeQuestions: string[];
  dosAndDonts: {
    dos: string[];
    donts: string[];
  };
}

export interface CitizenLegalGuidance {
  topic: string;
  userSpokenProblem: string;
  plainLanguageExplanation: string;
  spokenAudioText: string;
  spokenLanguage: LanguageCode;
  legalRightsSummary: string;
  statutoryUrgency: string;
  immediateActionSteps: string[];
  questionsToClarify: string[];
  documentsToPreserve: string[];
  disclaimer: string;
}

// ========================================================
// NyayaPath Multilingual Legal Action Planning Models
// ========================================================

export interface RoadmapStep {
  stepNumber: number;
  title: string;
  description: string;
  timeframe: string;
  category: 'urgent' | 'evidence' | 'notice' | 'court';
  completed?: boolean;
}

export interface LegalActionPlan {
  topic: string;
  category: string;
  statutoryAct: string;
  userSpeechOriginal: string;
  userSpeechEnglish: string;
  plainExplanation: string;
  plainExplanationLocal: string;
  legalRights: string[];
  urgencyClock: {
    level: 'critical' | 'high' | 'medium';
    deadlineText: string;
    warning: string;
  };
  roadmap: RoadmapStep[];
  followUpQuestions: Array<{
    id: string;
    questionEnglish: string;
    questionLocal: string;
    whyItMatters: string;
    answered?: boolean;
    answer?: string;
  }>;
  timelineEvents: Array<{
    id: string;
    dateOrStage: string;
    title: string;
    description: string;
    category: 'incident' | 'communication' | 'notice' | 'court';
  }>;
  documentChecklist: Array<{
    id: string;
    name: string;
    mandatory: boolean;
    reason: string;
    collected?: boolean;
  }>;
  questionsToAskLawyer: Array<{
    question: string;
    questionLocal: string;
    reason: string;
  }>;
  immediateSteps: {
    dos: string[];
    donts: string[];
  };
  disclaimer: string;
  providerUsed?: string;
  hybridExecution?: HybridExecutionMetadata;
}

export interface HybridExecutionMetadata {
  inferenceSource: 'on_device' | 'in_cloud';
  mode: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud' | 'prefer_in_cloud';
  latencyMs: number;
  modelName: string;
  reason: string;
  onDeviceAvailable: boolean;
  timestamp: string;
}
