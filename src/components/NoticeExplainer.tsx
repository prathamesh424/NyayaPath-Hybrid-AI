'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Volume2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  BookOpen,
  Loader2,
  Languages,
  Square,
  Pause,
  Play,
  Upload,
  Gauge,
  UserCheck,
  FileSignature,
  Building,
  Briefcase,
  Coins,
  Scale,
} from 'lucide-react';
import { LanguageCode, NoticeExplanation } from '@/types';
import { GNANI_SUPPORTED_LANGUAGES, getLanguageMeta } from '@/lib/languages';
import { SAMPLE_NOTICES, parseAndExplainNoticeLocally, SampleDocumentItem } from '@/lib/noticeEngine';
import { getAppSettings } from '@/lib/storage';
import { useLanguage } from '@/lib/languageContext';
import InferenceSourceBadge from './InferenceSourceBadge';

function getSectionHeaderLabels(lang: LanguageCode) {
  if (lang === 'mr-IN') {
    return {
      meaning: 'Plain Everyday Meaning (साध्या सोप्या शब्दांत अर्थ):',
      clauses: 'Confusing Clauses Explained (जाचक व किचकट अटींचे विश्लेषण):',
      legalMeaning: 'कायद्यानुसार खरा अर्थ: ',
      risks: 'Potential Risks & Hidden Traps (संभाव्य धोके / Red Flags):',
      questions: 'Questions to Ask BEFORE Signing / Replying (स्वाक्षरी किंवा उत्तरापूर्वी विचारण्याचे प्रश्न):',
      actions: 'What You Should Do Now (तातडीने काय करावे):',
      never: 'What You Should NEVER Do (काय करू नये):',
      guardianTitle: 'Notice & Contract Guardian (नोटिस व करार समजावून घ्या)',
    };
  }
  if (lang === 'en-IN') {
    return {
      meaning: 'Plain Everyday Meaning:',
      clauses: 'Confusing Clauses & Legal Impact:',
      legalMeaning: 'True Legal Meaning: ',
      risks: 'Critical Risks & Red Flags:',
      questions: 'Questions to Ask Before Signing or Responding:',
      actions: 'What You Should Do Now:',
      never: 'What You Should NEVER Do:',
      guardianTitle: 'Notice & Contract Guardian (Plain Language Analysis)',
    };
  }
  // Hindi and other Indic languages default
  return {
    meaning: 'Plain Everyday Meaning (सरल शब्दों में अर्थ):',
    clauses: 'Confusing Clauses Explained (कठिन व जोखिम भरी शर्तों का विश्लेषण):',
    legalMeaning: 'कानूनन सही अर्थ: ',
    risks: 'Potential Risks & Hidden Traps (संभावित जोखिम और चेतावनी):',
    questions: 'Questions to Ask BEFORE Signing / Replying (हस्ताक्षर या जवाब से पहले पूछने योग्य सवाल):',
    actions: 'What You Should Do Now (तुरंत क्या करें):',
    never: 'What You Should NEVER Do (क्या कदापि न करें):',
    guardianTitle: 'Notice & Contract Guardian (कानूनी नोटिस व करार विश्लेषण)',
  };
}

// Helper to formulate a complete, thorough spoken brief for notices & contracts
function buildNoticeFullSpokenScript(explanation: NoticeExplanation, lang: LanguageCode): string {
  const parts: string[] = [];

  if (lang === 'mr-IN') {
    parts.push(`दस्तावेज विश्लेषण: ${explanation.title}. प्रकार: ${explanation.noticeType}.`);
    if (explanation.statutoryDeadline) {
      parts.push(`महत्त्वाची कायदेशीर मुदत: ${explanation.statutoryDeadline}.`);
    }
    if (explanation.claimedAmount) {
      parts.push(`आर्थिक रक्कम किंवा दावा: ${explanation.claimedAmount}.`);
    }
    const summary = explanation.plainLanguageSummaryLocal || explanation.plainLanguageSummary;
    if (summary) {
      parts.push(`साध्या शब्दांत अर्थ: ${summary}`);
    }
    if (explanation.confusingClauses && explanation.confusingClauses.length > 0) {
      parts.push(`महत्त्वाच्या अटी:`);
      explanation.confusingClauses.slice(0, 3).forEach((clause, idx) => {
        const meaning = clause.plainMeaningLocal || clause.plainMeaning;
        parts.push(`कलम ${idx + 1}, ${clause.clauseTitle}: ${meaning}`);
      });
    }
    if (explanation.potentialRisks && explanation.potentialRisks.length > 0) {
      parts.push(`संभाव्य धोके:`);
      explanation.potentialRisks.slice(0, 3).forEach(risk => parts.push(`धोका: ${risk}`));
    }
    if (explanation.questionsBeforeSigning && explanation.questionsBeforeSigning.length > 0) {
      parts.push(`विचारण्याचे प्रश्न:`);
      explanation.questionsBeforeSigning.slice(0, 3).forEach((q, idx) => parts.push(`प्रश्न ${idx + 1}: ${q}`));
    }
    if (explanation.whatYouShouldDoNow && explanation.whatYouShouldDoNow.length > 0) {
      parts.push(`तातडीने काय करावे: ${explanation.whatYouShouldDoNow.slice(0, 2).join('. ')}.`);
    }
    if (explanation.whatYouShouldNeverDo && explanation.whatYouShouldNeverDo.length > 0) {
      parts.push(`काय करू नये: ${explanation.whatYouShouldNeverDo.slice(0, 2).join('. ')}.`);
    }
  } else if (lang === 'en-IN') {
    parts.push(`Document analysis for: ${explanation.title}. Category: ${explanation.noticeType}.`);
    if (explanation.statutoryDeadline) {
      parts.push(`Statutory deadline or action window: ${explanation.statutoryDeadline}.`);
    }
    if (explanation.claimedAmount) {
      parts.push(`Financial claim or consideration: ${explanation.claimedAmount}.`);
    }
    parts.push(`Plain language meaning: ${explanation.plainLanguageSummary}`);
    if (explanation.confusingClauses && explanation.confusingClauses.length > 0) {
      parts.push(`Important clauses explained:`);
      explanation.confusingClauses.slice(0, 3).forEach((clause, idx) => {
        parts.push(`Clause ${idx + 1}, ${clause.clauseTitle}: ${clause.plainMeaning}`);
      });
    }
    if (explanation.potentialRisks && explanation.potentialRisks.length > 0) {
      parts.push(`Critical risks and red flags:`);
      explanation.potentialRisks.slice(0, 3).forEach(risk => parts.push(`Risk: ${risk}`));
    }
    if (explanation.questionsBeforeSigning && explanation.questionsBeforeSigning.length > 0) {
      parts.push(`Questions to ask before signing or replying:`);
      explanation.questionsBeforeSigning.slice(0, 3).forEach((q, idx) => parts.push(`Question ${idx + 1}: ${q}`));
    }
    if (explanation.whatYouShouldDoNow && explanation.whatYouShouldDoNow.length > 0) {
      parts.push(`Recommended actions: ${explanation.whatYouShouldDoNow.slice(0, 2).join('. ')}.`);
    }
    if (explanation.whatYouShouldNeverDo && explanation.whatYouShouldNeverDo.length > 0) {
      parts.push(`What you should never do: ${explanation.whatYouShouldNeverDo.slice(0, 2).join('. ')}.`);
    }
  } else {
    // Hindi and other Indic languages
    parts.push(`दस्तावेज़ विश्लेषण: ${explanation.title}. श्रेणी: ${explanation.noticeType}.`);
    if (explanation.statutoryDeadline) {
      parts.push(`महत्वपूर्ण कानूनी समय सीमा: ${explanation.statutoryDeadline}.`);
    }
    if (explanation.claimedAmount) {
      parts.push(`दावा की गई राशि या जुर्माना: ${explanation.claimedAmount}.`);
    }
    const summary = explanation.plainLanguageSummaryLocal || explanation.plainLanguageSummary;
    if (summary) {
      parts.push(`सरल अर्थ: ${summary}`);
    }
    if (explanation.confusingClauses && explanation.confusingClauses.length > 0) {
      parts.push(`ज़रूरी शर्तें और उनका कानूनी अर्थ:`);
      explanation.confusingClauses.slice(0, 3).forEach((clause, idx) => {
        const meaning = clause.plainMeaningLocal || clause.plainMeaning;
        parts.push(`शर्त ${idx + 1}, ${clause.clauseTitle}: ${meaning}`);
      });
    }
    if (explanation.potentialRisks && explanation.potentialRisks.length > 0) {
      parts.push(`संभावित जोखिम और चेतावनी:`);
      explanation.potentialRisks.slice(0, 3).forEach(risk => parts.push(`जोखिम: ${risk}`));
    }
    if (explanation.questionsBeforeSigning && explanation.questionsBeforeSigning.length > 0) {
      parts.push(`हस्ताक्षर करने या जवाब देने से पहले पूछने योग्य सवाल:`);
      explanation.questionsBeforeSigning.slice(0, 3).forEach((q, idx) => parts.push(`सवाल ${idx + 1}: ${q}`));
    }
    if (explanation.whatYouShouldDoNow && explanation.whatYouShouldDoNow.length > 0) {
      parts.push(`तुरंत क्या करें: ${explanation.whatYouShouldDoNow.slice(0, 2).join('. ')}.`);
    }
    if (explanation.whatYouShouldNeverDo && explanation.whatYouShouldNeverDo.length > 0) {
      parts.push(`क्या कदापि न करें: ${explanation.whatYouShouldNeverDo.slice(0, 2).join('. ')}.`);
    }
  }

  return parts.join(' ');
}

export default function NoticeExplainer() {
  const { selectedLanguage, setLanguage: setSelectedLanguage, languageMeta } = useLanguage();
  const [noticeText, setNoticeText] = useState(SAMPLE_NOTICES[0].noticeText);
  const [activeSampleCategory, setActiveSampleCategory] = useState<'all' | 'notices' | 'agreements'>('all');

  const [explanation, setExplanation] = useState<NoticeExplanation>(() =>
    parseAndExplainNoticeLocally(SAMPLE_NOTICES[0].noticeText, 'hi-IN')
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // Audio configuration: speed & voice
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5); // Default 1.5x (fast & crisp)
  const [selectedVoice, setSelectedVoice] = useState<string>('Shivani');

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioAbortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop any active audio playback
  const handleStopVoice = () => {
    if (audioAbortControllerRef.current) {
      audioAbortControllerRef.current.abort();
      audioAbortControllerRef.current = null;
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsAudioLoading(false);
  };

  // Update playback rate dynamically if changed mid-audio
  useEffect(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      handleStopVoice();
    };
  }, []);

  // Analysis executor: Local instant preview + AI enhancement
  const performAnalysis = async (text: string, lang: LanguageCode) => {
    if (!text.trim()) return;
    handleStopVoice();
    setIsAnalyzing(true);

    // 1. Instant local heuristic preview (zero perceived lag)
    const quickLocal = parseAndExplainNoticeLocally(text, lang);
    setExplanation(quickLocal);

    // 2. Fetch deep LLM AI analysis in background
    try {
      const settings = getAppSettings();
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language: lang,
          apiKey: settings.geminiApiKey,
          groqApiKey: settings.groqApiKey,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.explanation) {
          setExplanation(data.explanation);
        }
      }
    } catch (err) {
      console.warn('AI Notice API failed, local heuristic preserved:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // When selecting a sample document
  const handleSelectSample = (sample: SampleDocumentItem) => {
    handleStopVoice();
    setNoticeText(sample.noticeText);
    setSelectedLanguage(sample.language);
    performAnalysis(sample.noticeText, sample.language);
  };

  // When changing language
  const handleLanguageChange = (lang: LanguageCode) => {
    handleStopVoice();
    setSelectedLanguage(lang);
    performAnalysis(noticeText, lang);
  };

  // Manual trigger to analyze
  const handleAnalyze = () => {
    if (!noticeText.trim()) return;
    performAnalysis(noticeText, selectedLanguage);
  };

  // Handle file upload (.txt, .pdf, .docx text)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    handleStopVoice();
    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        setNoticeText(content);
        performAnalysis(content, selectedLanguage);
      } else {
        setIsAnalyzing(false);
      }
    };
    reader.onerror = () => {
      setIsAnalyzing(false);
      alert('Could not read the uploaded file. Please paste the text directly.');
    };
    reader.readAsText(file);
  };

  // Start Voice Synthesis
  const handleListenExplanation = async () => {
    if (isSpeaking) {
      handleStopVoice();
      return;
    }

    handleStopVoice();
    setIsAudioLoading(true);

    const abortController = new AbortController();
    audioAbortControllerRef.current = abortController;

    try {
      const settings = getAppSettings();

      // Formulate complete spoken script
      const mainSpeech = buildNoticeFullSpokenScript(explanation, selectedLanguage);

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: mainSpeech,
          language: selectedLanguage,
          voice: selectedVoice,
          apiKey: settings.gnaniApiKey,
        }),
        signal: abortController.signal,
      });

      if (abortController.signal.aborted) return;
      const data = await res.json();
      if (abortController.signal.aborted) return;
      setIsAudioLoading(false);

      if (data.audioDataUrl) {
        const audio = new Audio(data.audioDataUrl);
        currentAudioRef.current = audio;
        audio.defaultPlaybackRate = playbackSpeed;
        audio.playbackRate = playbackSpeed;

        audio.onloadedmetadata = () => {
          if (currentAudioRef.current) currentAudioRef.current.playbackRate = playbackSpeed;
        };

        audio.onplay = () => {
          if (currentAudioRef.current) currentAudioRef.current.playbackRate = playbackSpeed;
        };

        setIsSpeaking(true);

        audio.onended = () => {
          setIsSpeaking(false);
          currentAudioRef.current = null;
        };

        audio.onerror = () => {
          setIsSpeaking(false);
          currentAudioRef.current = null;
        };

        await audio.play();
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        // Fallback to multilingual browser SpeechSynthesis (supports all 12 Indian regional languages)
        const isFemale = ['Shivani', 'Kalpana', 'Lakshmi'].includes(selectedVoice);
        const utterance = new SpeechSynthesisUtterance(mainSpeech);
        const targetLang = selectedLanguage === 'indic-auto' ? 'hi-IN' : selectedLanguage;
        utterance.lang = targetLang;
        utterance.rate = playbackSpeed;
        utterance.pitch = isFemale ? 1.15 : 0.95;

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = targetLang.split('-')[0].toLowerCase();
        const matchingVoices = voices.filter(v => {
          const vLang = v.lang.toLowerCase().replace('_', '-');
          return vLang === targetLang.toLowerCase() || vLang.startsWith(langPrefix);
        });

        if (matchingVoices.length > 0) {
          if (isFemale) {
            const femaleVoice = matchingVoices.find(v =>
              v.name.toLowerCase().includes('female') ||
              v.name.toLowerCase().includes('swara') ||
              v.name.toLowerCase().includes('heera') ||
              v.name.toLowerCase().includes('kalpana') ||
              v.name.toLowerCase().includes('pallavi') ||
              v.name.toLowerCase().includes('shruti') ||
              v.name.toLowerCase().includes('dhwani') ||
              v.name.toLowerCase().includes('tanishaa') ||
              v.name.toLowerCase().includes('sapna') ||
              v.name.toLowerCase().includes('sobhana') ||
              v.name.toLowerCase().includes('zira') ||
              v.name.toLowerCase().includes('google')
            );
            utterance.voice = femaleVoice || matchingVoices[0];
          } else {
            const maleVoice = matchingVoices.find(v =>
              v.name.toLowerCase().includes('male') ||
              v.name.toLowerCase().includes('ravi') ||
              v.name.toLowerCase().includes('hemant') ||
              v.name.toLowerCase().includes('valluvar') ||
              v.name.toLowerCase().includes('mohan') ||
              v.name.toLowerCase().includes('bashkar') ||
              v.name.toLowerCase().includes('niranjan') ||
              v.name.toLowerCase().includes('david')
            );
            utterance.voice = maleVoice || matchingVoices[0];
          }
        }

        setIsSpeaking(true);

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
      } else {
        setIsSpeaking(false);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        return;
      }
      console.warn('TTS playback error:', err);
      setIsAudioLoading(false);
      setIsSpeaking(false);
    }
  };

  const filteredSamples = SAMPLE_NOTICES.filter(s => {
    if (activeSampleCategory === 'all') return true;
    return s.category === activeSampleCategory;
  });

  const sectionLabels = getSectionHeaderLabels(selectedLanguage);

  return (
    <div className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] rounded-2xl shadow-subtle overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-5 sm:p-6 bg-obsidian-950 text-linen-100 border-b border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-brass-500/15 border border-brass-500/30 text-brass-400 flex items-center justify-center shadow-xs">
            <BookOpen className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-serif font-bold text-linen-100 tracking-tight">
                {sectionLabels.guardianTitle}
              </h2>
              <span className="text-[10px] bg-brass-500/20 text-brass-300 border border-brass-500/30 font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                AI Legal Guardian
              </span>
            </div>
            <p className="text-xs text-linen-300/80">
              Explain traffic e-challans, legal notices, rental agreements, employment bonds & loan papers • Expose hidden risks before signing or paying
            </p>
          </div>
        </div>

        {/* Language selector */}
        <div className="flex items-center space-x-2 text-xs">
          <Languages className="w-4 h-4 text-brass-400" />
          <span className="text-linen-300 font-medium">Explain In:</span>
          <select
            value={selectedLanguage}
            onChange={e => handleLanguageChange(e.target.value as LanguageCode)}
            className="bg-obsidian-900 border border-white/10 text-linen-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brass-400 font-semibold cursor-pointer max-w-[190px] sm:max-w-none text-xs"
          >
            {GNANI_SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-obsidian-900 text-linen-100">
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sample category filter tabs */}
      <div className="px-5 py-3 bg-linen-100/50 dark:bg-obsidian-950/60 border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-ink-800 dark:text-linen-300 mr-1 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400" />
            <span>Document Samples:</span>
          </span>

          <div className="inline-flex rounded-lg border border-black/[0.08] dark:border-white/[0.08] p-0.5 bg-white dark:bg-obsidian-950">
            <button
              onClick={() => setActiveSampleCategory('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                activeSampleCategory === 'all'
                  ? 'bg-ink-900 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs'
                  : 'text-ink-600 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveSampleCategory('notices')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                activeSampleCategory === 'notices'
                  ? 'bg-ink-900 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs'
                  : 'text-ink-600 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100'
              }`}
            >
              Legal & Traffic Notices
            </button>
            <button
              onClick={() => setActiveSampleCategory('agreements')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                activeSampleCategory === 'agreements'
                  ? 'bg-ink-900 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 shadow-xs'
                  : 'text-ink-600 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100'
              }`}
            >
              Agreements & Contracts
            </button>
          </div>
        </div>

        {/* Upload Document Button */}
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".txt,.pdf,.doc,.docx"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-800 dark:text-linen-200 font-semibold text-xs shadow-xs transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400" />
            <span>Upload Document (.txt, .pdf)</span>
          </button>
        </div>
      </div>

      {/* Quick sample buttons */}
      <div className="px-5 py-2.5 bg-white dark:bg-obsidian-900 border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap gap-2 text-xs">
        {filteredSamples.map(sample => (
          <button
            key={sample.id}
            type="button"
            onClick={() => handleSelectSample(sample)}
            className={`px-3 py-1.5 rounded-lg border text-left flex items-center space-x-1.5 text-xs transition-all ${
              noticeText === sample.noticeText
                ? 'bg-ink-900 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 border-ink-900 dark:border-brass-400 font-bold shadow-xs'
                : 'bg-linen-50 dark:bg-obsidian-850 text-ink-700 dark:text-linen-300 border-black/[0.06] dark:border-white/[0.07] hover:border-brass-500/40 hover:bg-linen-100 dark:hover:bg-obsidian-800'
            }`}
          >
            {sample.category === 'agreements' ? (
              <FileSignature className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400 shrink-0" />
            ) : (
              <Scale className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400 shrink-0" />
            )}
            <span>{sample.title}</span>
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Notice Input */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400" />
              <span>Document Text / Notice / Grievance:</span>
            </label>
            <span className="text-[11px] text-ink-500 dark:text-linen-400">Paste or type below</span>
          </div>

          <textarea
            rows={15}
            value={noticeText}
            onChange={e => setNoticeText(e.target.value)}
            placeholder="Paste text of the traffic e-challan, legal notice, rental agreement, employment contract, or loan paper here..."
            className="w-full font-mono text-xs text-ink-900 dark:text-linen-100 bg-linen-50/70 dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] rounded-xl p-3.5 leading-relaxed focus:outline-none focus:border-brass-500 focus:bg-white dark:focus:bg-obsidian-950 transition-colors"
          />

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing || !noticeText.trim()}
            className="w-full py-2.5 btn-gold font-bold text-xs rounded-xl shadow-subtle flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-obsidian-950" />
                <span>Analyzing Clauses & Risks...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-obsidian-950" />
                <span>Analyze Clauses & Uncover Hidden Risks</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column (7 cols): Simplified Explanation */}
        <div className="lg:col-span-7 space-y-5">
          {isAnalyzing ? (
            <div className="p-12 text-center space-y-3 bg-linen-50/60 dark:bg-obsidian-950/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl">
              <Loader2 className="w-8 h-8 animate-spin text-brass-500 mx-auto" />
              <h3 className="font-serif font-bold text-ink-900 dark:text-linen-100">
                Examining Legal Clauses & Statutory Traps...
              </h3>
              <p className="text-xs text-ink-500 dark:text-linen-400 max-w-sm mx-auto">
                Analyzing language in {languageMeta?.label || 'selected language'}, checking validity under Indian law.
              </p>
            </div>
          ) : (
            <>
              {/* Document Classification & Urgency Banner */}
              <div
                className={`p-4 rounded-xl border ${
                  explanation.urgencyLevel === 'critical'
                    ? 'bg-rose-500/[0.05] border-rose-500/30 dark:bg-rose-950/20 dark:border-rose-800/40'
                    : 'bg-brass-500/[0.05] border-brass-500/30 dark:bg-brass-950/20 dark:border-brass-800/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full font-mono bg-white dark:bg-obsidian-950 border border-black/[0.08] dark:border-white/[0.08] text-ink-900 dark:text-linen-100">
                    {explanation.noticeType}
                  </span>

                  <span className="text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full flex items-center space-x-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>Statutory Deadline / Window: {explanation.statutoryDeadline}</span>
                  </span>
                </div>

                <h3 className="text-base font-serif font-bold text-ink-900 dark:text-linen-100 mt-1">{explanation.title}</h3>
                {explanation.claimedAmount && (
                  <p className="text-xs font-mono font-semibold text-ink-700 dark:text-linen-200 mt-1">
                    Financial Impact / Claimed Consideration:{' '}
                    <span className="text-brass-600 dark:text-brass-400 font-bold">{explanation.claimedAmount}</span>
                  </p>
                )}

                {(explanation as any).hybridExecution && (
                  <div className="mt-2.5">
                    <InferenceSourceBadge metadata={(explanation as any).hybridExecution} />
                  </div>
                )}
              </div>

              {/* Audio Controls Toolbar: Voice Actor, Speed Controller ("Speeder"), Play & Stop */}
              <div className="bg-linen-100/70 dark:bg-obsidian-950 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                {/* Voice Selector */}
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-ink-600 dark:text-linen-400">Voice:</span>
                  <select
                    value={selectedVoice}
                    onChange={e => {
                      handleStopVoice();
                      setSelectedVoice(e.target.value);
                    }}
                    className="bg-white dark:bg-obsidian-850 border border-black/[0.08] dark:border-white/[0.08] rounded-lg px-2.5 py-1 text-ink-900 dark:text-linen-100 font-semibold focus:outline-none focus:border-brass-400 cursor-pointer text-xs"
                  >
                    <optgroup label="Female Voices (महिला आवाज)" className="bg-white dark:bg-obsidian-900">
                      <option value="Shivani">Shivani (Female, Clear & Crisp)</option>
                      <option value="Kalpana">Kalpana (Female, Expressive)</option>
                      <option value="Lakshmi">Lakshmi (Female, Warm)</option>
                    </optgroup>
                    <optgroup label="Male Voices (पुरुष आवाज)" className="bg-white dark:bg-obsidian-900">
                      <option value="Avinash">Avinash (Male, Professional)</option>
                      <option value="Devansh">Devansh (Male, Calm)</option>
                      <option value="Shubham">Shubham (Male, Deep)</option>
                      <option value="Prakash">Prakash (Male, Clear)</option>
                      <option value="Yashraj">Yashraj (Male, Confident)</option>
                    </optgroup>
                  </select>
                </div>

                {/* Speed Controller ("Speeder": 1.0x, 1.5x, 2.0x, 2.5x) */}
                <div className="flex items-center space-x-1.5">
                  <span className="font-semibold text-ink-600 dark:text-linen-400 flex items-center space-x-1">
                    <Gauge className="w-3.5 h-3.5 text-brass-500 dark:text-brass-400" />
                    <span>Speed:</span>
                  </span>
                  {[1.0, 1.5, 2.0, 2.5].map(spd => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => {
                        setPlaybackSpeed(spd);
                        if (currentAudioRef.current) {
                          currentAudioRef.current.playbackRate = spd;
                        }
                      }}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-all ${
                        playbackSpeed === spd
                          ? 'bg-brass-500 text-obsidian-950 shadow-xs ring-1 ring-brass-400 font-extrabold'
                          : 'bg-white dark:bg-obsidian-850 text-ink-700 dark:text-linen-300 hover:bg-linen-200 dark:hover:bg-obsidian-800 border border-black/[0.08] dark:border-white/[0.08]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                {/* Play / Stop Toggle Button */}
                <div>
                  {isAudioLoading ? (
                    <button
                      type="button"
                      onClick={handleStopVoice}
                      className="flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-brass-500/20 text-brass-400 border border-brass-500/30 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      title="Click to cancel synthesis"
                    >
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Synthesizing (Click Stop)...</span>
                    </button>
                  ) : isSpeaking ? (
                    <button
                      type="button"
                      onClick={handleStopVoice}
                      className="flex items-center space-x-1.5 text-xs font-bold px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-all active:scale-95"
                    >
                      <Square className="w-3.5 h-3.5 fill-white" />
                      <span>Stop Voice</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleListenExplanation}
                      className="flex items-center space-x-1.5 text-xs font-bold btn-gold px-3.5 py-1.5 rounded-lg shadow-xs transition-all active:scale-95"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[2.2]" />
                      <span>Listen ({languageMeta?.name || 'Voice'})</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Plain Language Summary */}
              <div className="bg-linen-50/70 dark:bg-obsidian-850/80 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider flex items-center space-x-1.5">
                  <HelpCircle className="w-4 h-4 text-brass-500 dark:text-brass-400" />
                  <span>{sectionLabels.meaning}</span>
                </h4>

                {/* Local language explanation */}
                {explanation.plainLanguageSummaryLocal && (
                  <p className="text-sm font-serif font-medium text-ink-900 dark:text-linen-100 leading-relaxed bg-white dark:bg-obsidian-950 border border-black/[0.06] dark:border-white/[0.08] p-3.5 rounded-lg">
                    "{explanation.plainLanguageSummaryLocal}"
                  </p>
                )}

                <p className="text-xs text-ink-700 dark:text-linen-300 leading-relaxed italic">
                  {explanation.plainLanguageSummary}
                </p>
              </div>

              {/* Confusing Clauses Broken Down */}
              {explanation.confusingClauses && explanation.confusingClauses.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <FileSignature className="w-4 h-4 text-brass-500 dark:text-brass-400" />
                    <span>{sectionLabels.clauses}</span>
                  </h4>

                  <div className="space-y-2.5">
                    {explanation.confusingClauses.map((clause, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          clause.risk === 'danger'
                            ? 'bg-rose-500/[0.04] dark:bg-rose-950/20 border-rose-500/25 dark:border-rose-900/40'
                            : 'bg-linen-50/80 dark:bg-obsidian-850 border-black/[0.06] dark:border-white/[0.07]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="font-serif font-bold text-ink-900 dark:text-linen-100 text-xs">
                            {clause.clauseTitle}
                          </h5>
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold ${
                              clause.risk === 'danger'
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
                                : 'bg-brass-500/15 text-brass-700 dark:text-brass-300 border border-brass-500/20'
                            }`}
                          >
                            {clause.risk === 'danger' ? 'High Risk Clause' : 'Caution'}
                          </span>
                        </div>

                        {clause.originalSnippet && (
                          <p className="font-mono text-[10px] text-ink-500 dark:text-linen-400 bg-white/80 dark:bg-obsidian-950 p-2 rounded border border-black/[0.06] dark:border-white/[0.08]">
                            "{clause.originalSnippet}"
                          </p>
                        )}

                        <p className="text-ink-800 dark:text-linen-200 font-medium leading-relaxed">
                          <strong className="text-brass-600 dark:text-brass-400">{sectionLabels.legalMeaning}</strong>
                          {clause.plainMeaningLocal || clause.plainMeaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Red Flags & Potential Risks */}
              {explanation.potentialRisks && explanation.potentialRisks.length > 0 && (
                <div className="bg-rose-500/[0.04] dark:bg-rose-950/20 border border-rose-500/20 dark:border-rose-900/40 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
                    <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{sectionLabels.risks}</span>
                  </h4>
                  <ul className="text-xs text-ink-800 dark:text-linen-200 space-y-1 list-disc list-inside leading-relaxed">
                    {explanation.potentialRisks.map((risk, i) => (
                      <li key={i}>{risk}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Questions to Ask BEFORE Signing / Replying */}
              {explanation.questionsBeforeSigning && explanation.questionsBeforeSigning.length > 0 && (
                <div className="bg-brass-500/[0.04] dark:bg-brass-950/20 border border-brass-500/20 dark:border-brass-900/40 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-brass-800 dark:text-brass-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
                    <HelpCircle className="w-4 h-4 text-brass-600 dark:text-brass-400" />
                    <span>{sectionLabels.questions}</span>
                  </h4>
                  <ul className="text-xs text-ink-800 dark:text-linen-200 space-y-1.5 list-decimal list-inside leading-relaxed">
                    {explanation.questionsBeforeSigning.map((q, i) => (
                      <li key={i} className="font-medium">
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Do's and Don'ts side-by-side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* DO's */}
                <div className="bg-emerald-500/[0.04] dark:bg-emerald-950/20 border border-emerald-500/20 dark:border-emerald-900/40 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{sectionLabels.actions}</span>
                  </h4>
                  <ul className="text-xs text-ink-800 dark:text-linen-200 space-y-1 list-disc list-inside leading-relaxed">
                    {explanation.whatYouShouldDoNow.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* DONT's */}
                <div className="bg-rose-500/[0.04] dark:bg-rose-950/20 border border-rose-500/20 dark:border-rose-900/40 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{sectionLabels.never}</span>
                  </h4>
                  <ul className="text-xs text-ink-800 dark:text-linen-200 space-y-1 list-disc list-inside leading-relaxed">
                    {explanation.whatYouShouldNeverDo.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
