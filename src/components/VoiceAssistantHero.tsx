'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Clock,
  Languages,
  Loader2,
  FileCheck2,
  Calendar,
  HelpCircle,
  AlertCircle,
  Printer,
  Compass,
  CheckCircle2,
  Sparkles,
  FileText,
  Send,
  Settings,
} from 'lucide-react';
import { LanguageCode, LegalActionPlan } from '@/types';
import { getAppSettings } from '@/lib/storage';
import { convertBlobToWav } from '@/lib/audioUtils';
import {
  GNANI_SUPPORTED_LANGUAGES,
  getLanguageMeta,
  getPresetQuestion,
  buildFullSpokenScript,
  PRESET_SCENARIOS,
} from '@/lib/languages';
import { useLanguage } from '@/lib/languageContext';
import HybridAIDashboard from './HybridAIDashboard';
import InferenceSourceBadge from './InferenceSourceBadge';
import IntakeFactReview from './IntakeFactReview';
import {
  extractOnDeviceIntake,
  HybridExecutionMetadata,
} from '@/lib/firebase/aiLogic';
import { saveConsentCaseToFirestore } from '@/lib/firebase/firestore';
import { initRemoteConfig } from '@/lib/firebase/remoteConfig';
import { initAppCheck } from '@/lib/firebase/appCheck';

interface VoiceAssistantHeroProps {
  onTimelineGenerated?: (timeline: any[]) => void;
  onOpenNoticeExplainer?: () => void;
  onOpenLawyerPrep?: () => void;
}

export default function VoiceAssistantHero({
  onOpenNoticeExplainer,
  onOpenLawyerPrep,
}: VoiceAssistantHeroProps) {
  const { selectedLanguage, setLanguage: setSelectedLanguage, languageMeta } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');

  const [userSpokenText, setUserSpokenText] = useState('');
  const [userSpokenTranslation, setUserSpokenTranslation] = useState('');
  const [manualText, setManualText] = useState('');

  const [plan, setPlan] = useState<LegalActionPlan | null>(null);

  // Firebase AI Logic Hybrid State
  const [selectedMode, setSelectedMode] = useState<'prefer_on_device' | 'only_on_device' | 'only_in_cloud'>('prefer_on_device');
  const [cloudConsent, setCloudConsent] = useState<boolean>(true);
  const [currentExecution, setCurrentExecution] = useState<HybridExecutionMetadata | null>(null);
  const [intakeData, setIntakeData] = useState<{
    category: string;
    topic: string;
    confirmedFacts: string[];
    parties: string[];
    criticalDates: string[];
    followUpQuestion: string;
    metadata: HybridExecutionMetadata;
  } | null>(null);

  // Speech Error State for graceful failure handling (silence, no speech, quota)
  const [speechError, setSpeechError] = useState<{
    message: string;
    isQuota?: boolean;
    isSilent?: boolean;
  } | null>(null);

  // TTS audio & fallback states
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsTextToSpeak, setTtsTextToSpeak] = useState<string>('');
  const [ttsProvider, setTtsProvider] = useState<'gnani' | 'browser' | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0); // 1.0x natural rate
  const [selectedVoice, setSelectedVoice] = useState<string>('Shivani');
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const [activeOutputTab, setActiveOutputTab] = useState<
    'roadmap' | 'explanation' | 'timeline' | 'documents' | 'followup' | 'lawyer_prep'
  >('roadmap');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Track previous language to avoid stacking and re-translate on language change
  const prevLangRef = useRef<LanguageCode>(selectedLanguage);

  // Cleanly handle language switching when a plan is already active
  useEffect(() => {
    if (prevLangRef.current !== selectedLanguage) {
      prevLangRef.current = selectedLanguage;

      // Stop any current voice playback
      handleStopTts();
      setTtsAudioUrl(null);
      setTtsTextToSpeak('');

      // If a legal plan is currently showing, re-analyze / re-translate it into the newly selected language!
      if (plan && (userSpokenText || plan.userSpeechOriginal)) {
        const textToAnalyze = userSpokenText || plan.userSpeechOriginal;
        runLegalAnalysis(textToAnalyze, selectedLanguage);
      }
    }
  }, [selectedLanguage]);

  // Preload browser voices for instant high-quality SpeechSynthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }

    // Initialize Firebase App Check & Remote Config on client
    initAppCheck();
    initRemoteConfig().then(cfg => {
      if (cfg.aiHybridModePreference) {
        setSelectedMode(cfg.aiHybridModePreference as any);
      }
      setCloudConsent(cfg.requireCloudConsent);
    });
  }, []);

  // Start live microphone recording
  const startRecording = async () => {
    try {
      setSpeechError(null);
      setUserSpokenText('');
      setUserSpokenTranslation('');
      setPlan(null);
      setIntakeData(null);
      setTtsAudioUrl(null);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      setIsPlayingTts(false);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        await processUserVoice(audioBlob);
      };

      mediaRecorder.start(200);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } catch (err) {
      setSpeechError({
        message: 'Microphone access was denied or not detected. Please allow microphone permissions in your browser.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  // Convert browser audio to 16kHz WAV and transcribe with Gnani Prisma STT
  const processUserVoice = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setSpeechError(null);
    setProcessingStatus('Converting audio to 16kHz WAV for Gnani Prisma STT...');
    try {
      const settings = getAppSettings();
      const wavBlob = await convertBlobToWav(audioBlob, 16000);

      if (wavBlob.size < 500) {
        throw new Error('No distinct speech detected. Recording was empty or too quiet.');
      }

      setProcessingStatus(`Transcribing speech in ${languageMeta.name} with Gnani AI Prisma v3.0...`);
      const formData = new FormData();
      formData.append('audio', wavBlob, `citizen_voice_${Date.now()}.wav`);
      formData.append('languageHint', selectedLanguage);
      formData.append('speakerLabel', 'Citizen / Client');
      if (settings.gnaniApiKey) formData.append('apiKey', settings.gnaniApiKey);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const errMsg = data.error || 'Failed to recognize speech';
        if (data.quotaExceeded || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('rate limit')) {
          setSpeechError({
            message:
              'Gnani AI daily free quota limit reached. You can enter your personal API key in Settings to continue without interruption.',
            isQuota: true,
          });
          return;
        }
        if (res.status === 422 || errMsg.toLowerCase().includes('no distinct speech')) {
          setSpeechError({
            message: `No distinct speech detected. Please speak closer to your microphone in ${languageMeta.nativeName} (${languageMeta.name}) and try again.`,
            isSilent: true,
          });
          return;
        }
        throw new Error(errMsg);
      }

      const spoken = data.transcript?.textIndic || '';
      if (!spoken || spoken.trim() === '') {
        setSpeechError({
          message: `No speech could be captured. Please hold your microphone closer and speak clearly in ${languageMeta.nativeName} (${languageMeta.name}).`,
          isSilent: true,
        });
        return;
      }

      const english = data.transcript?.textEnglish;
      setUserSpokenText(spoken);
      setUserSpokenTranslation(english || spoken);

      await startIntakeExtraction(spoken, selectedLanguage);
    } catch (err: any) {
      console.warn('Audio transcription error:', err);
      const errMsg = err?.message || '';
      if (errMsg.toLowerCase().includes('no distinct speech') || errMsg.toLowerCase().includes('empty')) {
        setSpeechError({
          message: `No distinct speech detected. Please hold your microphone closer and speak clearly in ${languageMeta.nativeName} (${languageMeta.name}).`,
          isSilent: true,
        });
      } else if (errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('limit')) {
        setSpeechError({
          message: 'Gnani AI API quota limit reached. You can add your personal API key in Settings.',
          isQuota: true,
        });
      } else {
        setSpeechError({
          message: errMsg || 'Could not recognize speech. Please try speaking again.',
        });
      }
      setUserSpokenText('');
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Step 5: On-Device AI Intake & Entity Extraction (Gemini Nano via Firebase AI Logic)
  const startIntakeExtraction = async (text: string, langToUse: LanguageCode) => {
    setIsProcessing(true);
    setSpeechError(null);
    setPlan(null);
    setProcessingStatus(`Running on-device AI intake & entity extraction in ${getLanguageMeta(langToUse).name}...`);

    try {
      const intake = await extractOnDeviceIntake(text, langToUse);
      setIntakeData(intake);
      setCurrentExecution(intake.metadata);
    } catch (err: any) {
      console.warn('On-device intake fallback, proceeding to full analysis:', err);
      await runLegalAnalysis(text, langToUse);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Step 6 & 7: Proceed from User Review & Clarification to Full Legal Roadmap
  const handleProceedFromReview = async (reviewedData: {
    confirmedFacts: string[];
    userClarificationAnswer: string;
  }) => {
    if (!intakeData) return;
    const original = userSpokenText || manualText || intakeData.confirmedFacts.join('. ');
    const combined = [
      `Problem: ${original}`,
      `Confirmed Facts: ${reviewedData.confirmedFacts.join('; ')}`,
      reviewedData.userClarificationAnswer ? `Citizen Clarification: ${reviewedData.userClarificationAnswer}` : '',
    ].filter(Boolean).join('\n');

    setIntakeData(null);
    await runLegalAnalysis(combined, selectedLanguage);
  };

  // Run AI Legal Action Reasoning via Firebase AI Logic Hybrid Inference
  const runLegalAnalysis = async (text: string, langOverride?: LanguageCode) => {
    const langToUse = langOverride || selectedLanguage;
    setIsProcessing(true);
    setProcessingStatus(`Executing Firebase AI Logic hybrid analysis in ${getLanguageMeta(langToUse).name}...`);
    try {
      const settings = getAppSettings();
      const res = await fetch('/api/guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language: langToUse,
          apiKey: settings.geminiApiKey,
          inferenceMode: selectedMode,
          cloudConsent: cloudConsent,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate legal plan');
      }

      const generatedPlan: LegalActionPlan = data.plan;

      if (data.executionMetadata) {
        generatedPlan.hybridExecution = data.executionMetadata;
        setCurrentExecution(data.executionMetadata);
      } else if (generatedPlan.hybridExecution) {
        setCurrentExecution(generatedPlan.hybridExecution);
      }

      // If user consented, save to Cloud Firestore
      if (cloudConsent) {
        saveConsentCaseToFirestore({
          id: `case-${Date.now()}`,
          topic: generatedPlan.topic,
          category: generatedPlan.category,
          language: langToUse,
          userSpeechOriginal: text,
          plan: generatedPlan,
          inferenceSource: generatedPlan.hybridExecution?.inferenceSource || 'in_cloud',
          userConsentedToCloud: true,
          createdAt: new Date().toISOString(),
        }).catch(e => console.warn('[Firestore] Auto-save skipped:', e));
      }

      setPlan(generatedPlan);
      setActiveOutputTab('roadmap');

      // Synthesize FULL COMPREHENSIVE spoken answer (Topic, Law, Explanation, Urgency, Rights, Steps, Advice)
      const fullSpeechScript = buildFullSpokenScript(generatedPlan, langToUse);
      synthesizeResponseVoice(fullSpeechScript, selectedVoice, langToUse);
    } catch (err: any) {
      console.error('Action plan error:', err);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Stop any active TTS audio
  const handleStopTts = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingTts(false);
    setIsAudioLoading(false);
  };

  // Synthesize voice using Gnani Timbre TTS at 48kHz (with browser speech fallback)
  const synthesizeResponseVoice = async (textToSpeak: string, overrideVoice?: string, langOverride?: LanguageCode) => {
    setIsAudioLoading(true);
    setTtsTextToSpeak(textToSpeak);
    const langToUse = langOverride || selectedLanguage;

    try {
      const settings = getAppSettings();
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          language: langToUse,
          voice: overrideVoice || selectedVoice,
          speed: 1.0,
          apiKey: settings.gnaniApiKey,
        }),
      });

      const data = await res.json();
      setIsAudioLoading(false);

      if (data.audioDataUrl) {
        setTtsAudioUrl(data.audioDataUrl);
        setTtsProvider('gnani');
        if (audioPlayerRef.current) {
          audioPlayerRef.current.pause();
          audioPlayerRef.current = null;
        }
      } else {
        // Fallback to browser SpeechSynthesis
        setTtsAudioUrl(null);
        setTtsProvider('browser');
      }
    } catch (e) {
      console.warn('TTS fetch failed:', e);
      setIsAudioLoading(false);
      setTtsAudioUrl(null);
      setTtsProvider('browser');
    }
  };

  const toggleTtsPlay = () => {
    if (isPlayingTts) {
      handleStopTts();
      return;
    }

    // 1. If Gnani Timbre 48kHz studio audio is available, play it via Audio element
    if (ttsAudioUrl) {
      if (!audioPlayerRef.current) {
        const audio = new Audio(ttsAudioUrl);
        audioPlayerRef.current = audio;
        audio.defaultPlaybackRate = playbackSpeed;
        audio.playbackRate = playbackSpeed;

        audio.onloadedmetadata = () => {
          if (audioPlayerRef.current) audioPlayerRef.current.playbackRate = playbackSpeed;
        };
        audio.onplay = () => {
          if (audioPlayerRef.current) audioPlayerRef.current.playbackRate = playbackSpeed;
        };

        audio.onended = () => setIsPlayingTts(false);
        audio.onerror = () => setIsPlayingTts(false);
      } else {
        audioPlayerRef.current.playbackRate = playbackSpeed;
      }

      audioPlayerRef.current
        .play()
        .then(() => {
          setIsPlayingTts(true);
        })
        .catch(e => console.warn('Audio play error:', e));
      return;
    }

    // 2. Multilingual Browser SpeechSynthesis for all 12 Indian regional languages
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const speechText = ttsTextToSpeak || (plan ? buildFullSpokenScript(plan, selectedLanguage) : '');

      if (!speechText) return;

      const utterance = new SpeechSynthesisUtterance(speechText);
      const targetLang = selectedLanguage === 'indic-auto' ? 'hi-IN' : selectedLanguage;
      utterance.lang = targetLang;
      utterance.rate = playbackSpeed;

      const isFemale = ['Shivani', 'Kalpana', 'Lakshmi'].includes(selectedVoice);
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = targetLang.split('-')[0].toLowerCase();
      const matchingVoices = voices.filter(v => {
        const vLang = v.lang.toLowerCase().replace('_', '-');
        return vLang === targetLang.toLowerCase() || vLang.startsWith(langPrefix);
      });

      if (matchingVoices.length > 0) {
        if (isFemale) {
          // Identify female voice
          const female = matchingVoices.find(v => {
            const n = v.name.toLowerCase();
            return (
              n.includes('female') ||
              n.includes('swara') ||
              n.includes('heera') ||
              n.includes('kalpana') ||
              n.includes('pallavi') ||
              n.includes('shruti') ||
              n.includes('dhwani') ||
              n.includes('tanishaa') ||
              n.includes('sapna') ||
              n.includes('sobhana') ||
              n.includes('zira') ||
              n.includes('google')
            );
          });
          if (female) {
            utterance.voice = female;
            utterance.pitch = 1.05;
          } else {
            // If only male voice installed for this language, elevate pitch cleanly
            utterance.voice = matchingVoices[0];
            utterance.pitch = 1.35;
          }
        } else {
          // Identify male voice
          const male = matchingVoices.find(v => {
            const n = v.name.toLowerCase();
            return (
              n.includes('male') ||
              n.includes('ravi') ||
              n.includes('hemant') ||
              n.includes('valluvar') ||
              n.includes('mohan') ||
              n.includes('bashkar') ||
              n.includes('niranjan') ||
              n.includes('david')
            );
          });
          utterance.voice = male || matchingVoices[0];
          utterance.pitch = 0.95;
        }
      }

      utterance.onstart = () => setIsPlayingTts(true);
      utterance.onend = () => setIsPlayingTts(false);
      utterance.onerror = () => setIsPlayingTts(false);

      window.speechSynthesis.speak(utterance);
      setIsPlayingTts(true);
    }
  };

  // Quick Preset Prompt Handler: DOES NOT OVERWRITE selectedLanguage!
  const handleQuickPrompt = (promptType: string, langCode?: LanguageCode) => {
    // If testing the bottom 12-language switcher, user explicitly chooses to switch language
    if (langCode && langCode !== 'indic-auto') {
      setSelectedLanguage(langCode);
      const match = GNANI_SUPPORTED_LANGUAGES.find(l => l.code === langCode);
      if (match) {
        setUserSpokenText(match.sampleQuestion);
        setUserSpokenTranslation(match.sampleTranslation);
        startIntakeExtraction(match.sampleQuestion, langCode);
      }
      return;
    }

    // When clicking suggested questions (Cheque, Landlord, Land, etc.):
    // KEEP selectedLanguage! Load question in the user's active language!
    const { text, trans } = getPresetQuestion(promptType, selectedLanguage);
    setUserSpokenText(text);
    setUserSpokenTranslation(trans);
    startIntakeExtraction(text, selectedLanguage);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    setUserSpokenText(manualText.trim());
    setUserSpokenTranslation(manualText.trim());
    startIntakeExtraction(manualText.trim(), selectedLanguage);
    setManualText('');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Live Firebase AI Logic Hybrid Inference Dashboard */}
      <HybridAIDashboard
        currentExecution={currentExecution}
        selectedMode={selectedMode}
        onModeChange={setSelectedMode}
        cloudConsent={cloudConsent}
        onConsentChange={setCloudConsent}
      />

      {/* Editorial Hero Voice Card (Bespoke Luxury Juris Theme) */}
      <div className="legal-card relative overflow-hidden p-6 sm:p-10 text-center transition-all">
        {/* Soft heritage brass atmospheric glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[32rem] h-28 bg-brass-500/[0.07] dark:bg-brass-400/[0.05] blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-2xl mx-auto space-y-6 relative">
          {/* Top minimal judicial badge */}
          <div className="inline-flex items-center space-x-2 bg-brass-500/[0.08] dark:bg-brass-400/[0.07] border border-brass-500/20 dark:border-brass-400/20 px-3.5 py-1 rounded-full text-xs text-brass-800 dark:text-brass-300 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-brass-600 dark:bg-brass-400 animate-pulse" />
            <span className="font-semibold tracking-wider uppercase font-mono text-[11px]">NyayaPath • न्यायपथ</span>
            <span className="text-ink-400 dark:text-ink-500">• Voice-First Legal Action Platform</span>
          </div>

          {/* Main Title */}
          <h1 className="font-serif-legal font-bold text-3xl sm:text-4xl lg:text-[2.6rem] text-ink-950 dark:text-white tracking-tight leading-[1.2]">
            अपनी कानूनी समस्या बोलें, <span className="font-serif italic font-normal text-brass-600 dark:text-brass-400">स्पष्ट कार्ययोजना पाएं</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 max-w-xl mx-auto leading-relaxed">
            Explain your legal dispute naturally in <strong>12 Indian regional languages</strong> with Gnani AI.
            NyayaPath analyzes statutory limitations, extracts rights, and maps a day-by-day action roadmap.
          </p>

          {/* Language selector pill */}
          <div className="inline-flex items-center space-x-2 text-xs text-ink-700 dark:text-ink-300 border border-black/[0.06] dark:border-white/[0.08] rounded-full px-3 py-1 bg-white dark:bg-obsidian-800 shadow-subtle">
            <Languages className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400 shrink-0" />
            <span className="text-[11px] font-medium text-ink-500 dark:text-ink-400">Speaking in:</span>
            <select
              value={selectedLanguage}
              onChange={e => setSelectedLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-ink-950 dark:text-white font-semibold pr-1 text-xs focus:outline-none cursor-pointer max-w-[210px] sm:max-w-none truncate"
            >
              {GNANI_SUPPORTED_LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-white dark:bg-obsidian-900 text-ink-950 dark:text-white">
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* Acoustic Microphone Console (Sculpted Concentric Rings) */}
          <div className="py-2 flex flex-col items-center justify-center space-y-3">
            <div
              className={`rounded-full flex items-center justify-center transition-all ${
                isRecording
                  ? 'p-2 border-2 border-rose-500/40 animate-acoustic-ring'
                  : 'p-1.5 border border-brass-500/20 dark:border-brass-400/20'
              }`}
            >
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isProcessing}
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center transition-all ${
                  isRecording
                    ? 'bg-rose-600 text-white shadow-lifted scale-105 active:scale-95'
                    : isProcessing
                    ? 'bg-obsidian-800 text-brass-400 border border-brass-500/30 cursor-wait'
                    : 'bg-gradient-to-b from-white to-linen-100 dark:from-obsidian-800 dark:to-obsidian-900 text-brass-700 dark:text-brass-300 border border-black/[0.08] dark:border-white/[0.12] shadow-lifted hover:border-brass-500/60 hover:scale-[1.03] active:scale-[0.98]'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-5 h-5 fill-white" />
                    <span className="text-[10px] font-mono mt-1 font-bold">
                      {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}
                    </span>
                  </>
                ) : isProcessing ? (
                  <Loader2 className="w-6 h-6 animate-spin text-brass-400" />
                ) : (
                  <>
                    <Mic className="w-6 h-6 stroke-[2]" />
                    <span className="text-[9px] font-mono tracking-wider uppercase mt-1 font-semibold text-ink-600 dark:text-ink-400 group-hover:text-brass-600">
                      Tap & Speak
                    </span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-ink-500 dark:text-ink-400 font-mono">
              {isRecording
                ? 'Recording your voice... Tap again to stop and analyze'
                : isProcessing
                ? processingStatus || 'Processing with Gnani AI & LLM reasoning...'
                : `Click mic to speak your problem in ${languageMeta.nativeName} (${languageMeta.name})`}
            </p>
          </div>

          {/* Or Type Problem Form */}
          <form onSubmit={handleManualSubmit} className="max-w-xl mx-auto flex items-center space-x-2">
            <input
              type="text"
              value={manualText}
              onChange={e => setManualText(e.target.value)}
              placeholder="Or type your legal problem here (e.g. cheque bounce, landlord notice, land dispute)..."
              disabled={isProcessing || isRecording}
              className="flex-1 bg-white dark:bg-obsidian-900 border border-black/[0.08] dark:border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-ink-900 dark:text-ink-100 placeholder-ink-400 dark:placeholder-ink-500 focus:outline-none focus:border-brass-500 shadow-subtle"
            />
            <button
              type="submit"
              disabled={isProcessing || !manualText.trim()}
              className="btn-gold px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-50 flex items-center space-x-1.5 shadow-subtle"
            >
              <span>Analyze</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Problem Presets (Never changes the user's selected language) */}
          <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2.5">
            <span className="text-[11px] text-ink-500 dark:text-ink-400 font-mono uppercase tracking-wider block">
              Curated Legal Scenarios (Retains your {languageMeta.nativeName}):
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickPrompt('cheque')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-800 dark:text-ink-200 border border-black/[0.06] dark:border-white/[0.08] font-medium transition-all shadow-subtle hover:border-brass-500/40"
              >
                ₹3.5L Cheque Bounce Notice
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('landlord')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-800 dark:text-ink-200 border border-black/[0.06] dark:border-white/[0.08] font-medium transition-all shadow-subtle hover:border-brass-500/40"
              >
                Tenant Eviction Threat
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('land')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-800 dark:text-ink-200 border border-black/[0.06] dark:border-white/[0.08] font-medium transition-all shadow-subtle hover:border-brass-500/40"
              >
                Farm JCB Boundary Encroachment
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('police')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-800 dark:text-ink-200 border border-black/[0.06] dark:border-white/[0.08] font-medium transition-all shadow-subtle hover:border-brass-500/40"
              >
                Police 41A Summons
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('cyber')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-800 dark:text-ink-200 border border-black/[0.06] dark:border-white/[0.08] font-medium transition-all shadow-subtle hover:border-brass-500/40"
              >
                ₹75K Bank Cyber Fraud
              </button>
            </div>

            {/* 12 Indian Regional Languages Test Switcher */}
            <div className="pt-2">
              <span className="text-[10px] text-ink-400 dark:text-ink-500 font-mono uppercase tracking-wider block mb-1.5">
                Switch Language Directly (12 Indic Regions):
              </span>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                {GNANI_SUPPORTED_LANGUAGES.filter(l => l.code !== 'indic-auto').map(lang => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleQuickPrompt('', lang.code)}
                    className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                      selectedLanguage === lang.code
                        ? 'bg-brass-500/15 text-brass-800 dark:text-brass-300 border-brass-500/30 font-semibold shadow-subtle'
                        : 'bg-white dark:bg-obsidian-800 hover:bg-linen-100 dark:hover:bg-obsidian-750 text-ink-700 dark:text-ink-300 border-black/[0.06] dark:border-white/[0.08]'
                    }`}
                    title={`Test sample legal scenario in ${lang.name} (${lang.nativeName})`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-[9px] opacity-75 ml-1">({lang.name})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Graceful Voice Input Error Card */}
      {speechError && (
        <div className="bg-amber-50 dark:bg-zinc-950 border border-amber-300 dark:border-amber-900/60 rounded-2xl p-5 space-y-3 transition-colors shadow-xs animate-in fade-in duration-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-200">
                  {speechError.isSilent
                    ? 'No Clear Speech Captured (आवाज सुनाई नहीं दी)'
                    : speechError.isQuota
                    ? 'Gnani AI Free Quota Exhausted'
                    : 'Voice Input Notice (आवाज नोटिस)'}
                </h3>
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  Language selected:{' '}
                  <span className="font-semibold">
                    {languageMeta.nativeName} ({languageMeta.name})
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-950 text-xs px-2 py-1 rounded-md"
              title="Dismiss notice"
            >
              ✕
            </button>
          </div>

          <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-300 leading-relaxed font-sans">
            {speechError.message}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs px-3.5 py-1.5 rounded-lg shadow-2xs transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Tap to Speak Again</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-xs text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* User Spoken Transcript Output */}
      {userSpokenText && (
        <div className="legal-card p-5 space-y-2 transition-all">
          <div className="flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span className="font-mono uppercase tracking-wider flex items-center space-x-1.5 text-[11px]">
              <Mic className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Transcribed Speech (Gnani AI Prisma v3.0):</span>
            </span>
            <span className="font-mono text-[10px] bg-black/[0.03] dark:bg-white/[0.04] px-2.5 py-0.5 rounded border border-black/[0.06] dark:border-white/[0.08]">
              {selectedLanguage}
            </span>
          </div>

          <p className="text-sm sm:text-base font-serif-legal font-bold text-ink-950 dark:text-white leading-relaxed">
            "{userSpokenText}"
          </p>

          {userSpokenTranslation && userSpokenTranslation !== userSpokenText && (
            <p className="text-xs text-ink-500 dark:text-ink-400 italic">
              English context: {userSpokenTranslation}
            </p>
          )}
        </div>
      )}

      {/* Step 6 & 7: On-Device Fact Extraction & Review Before Full Analysis */}
      {intakeData && !plan && (
        <IntakeFactReview
          intakeData={intakeData}
          onProceedToFullAnalysis={handleProceedFromReview}
          onCancel={() => setIntakeData(null)}
          isProcessing={isProcessing}
        />
      )}

      {/* Structured Legal Action Plan Dashboard */}
      {plan && (
        <div className="legal-card overflow-hidden shadow-subtle transition-all space-y-4">
          {/* Situation Title & Voice Player Bar */}
          <div className="p-5 sm:p-6 border-b border-black/[0.06] dark:border-white/[0.07] bg-linen-50/70 dark:bg-obsidian-900/70 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-brass-700 dark:text-brass-300 font-bold bg-brass-500/10 border border-brass-500/20 px-2 py-0.5 rounded">
                  {plan.category}
                </span>
                <span className="text-[11px] font-mono text-ink-500 dark:text-ink-400">{plan.statutoryAct}</span>
              </div>
              <h2 className="text-base sm:text-xl font-serif-legal font-bold text-ink-950 dark:text-white mt-1">
                {plan.topic}
              </h2>
              {plan.hybridExecution && (
                <div className="mt-2.5">
                  <InferenceSourceBadge metadata={plan.hybridExecution} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Voice Actor & Speed Controls */}
              {plan && (
                <div className="flex items-center space-x-1.5 bg-white dark:bg-obsidian-800 p-1 rounded-xl border border-black/[0.06] dark:border-white/[0.08] text-xs shadow-subtle">
                  <select
                    value={selectedVoice}
                    onChange={e => {
                      handleStopTts();
                      const newVoice = e.target.value;
                      setSelectedVoice(newVoice);
                      if (plan) {
                        const fullScript = buildFullSpokenScript(plan, selectedLanguage);
                        synthesizeResponseVoice(fullScript, newVoice);
                      }
                    }}
                    className="bg-transparent text-ink-900 dark:text-white font-semibold px-2 py-1 text-xs focus:outline-none cursor-pointer"
                  >
                    <optgroup label="Female Voices (महिला आवाज)">
                      <option value="Shivani" className="bg-white dark:bg-obsidian-900">
                        Shivani (Female, Clear)
                      </option>
                      <option value="Kalpana" className="bg-white dark:bg-obsidian-900">
                        Kalpana (Female, Expressive)
                      </option>
                      <option value="Lakshmi" className="bg-white dark:bg-obsidian-900">
                        Lakshmi (Female, Warm)
                      </option>
                    </optgroup>
                    <optgroup label="Male Voices (पुरुष आवाज)">
                      <option value="Avinash" className="bg-white dark:bg-obsidian-900">
                        Avinash (Male, Professional)
                      </option>
                      <option value="Devansh" className="bg-white dark:bg-obsidian-900">
                        Devansh (Male, Calm)
                      </option>
                      <option value="Shubham" className="bg-white dark:bg-obsidian-900">
                        Shubham (Male, Deep)
                      </option>
                      <option value="Prakash" className="bg-white dark:bg-obsidian-900">
                        Prakash (Male, Clear)
                      </option>
                      <option value="Yashraj" className="bg-white dark:bg-obsidian-900">
                        Yashraj (Male, Confident)
                      </option>
                    </optgroup>
                  </select>

                  <div className="flex items-center border-l border-black/[0.08] dark:border-white/[0.08] pl-1.5 space-x-1">
                    {[1.0, 1.25, 1.5, 2.0].map(spd => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => {
                          setPlaybackSpeed(spd);
                          if (audioPlayerRef.current) audioPlayerRef.current.playbackRate = spd;
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                          playbackSpeed === spd
                            ? 'bg-brass-500 text-obsidian-950 shadow-subtle'
                            : 'text-ink-600 dark:text-ink-400 hover:text-ink-950 dark:hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Play / Stop Button (Speaks FULL legal brief in 48kHz natural voice) */}
              {plan &&
                (isPlayingTts ? (
                  <button
                    type="button"
                    onClick={handleStopTts}
                    className="flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-subtle transition-opacity"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Stop Voice</span>
                  </button>
                ) : isAudioLoading ? (
                  <button
                    type="button"
                    disabled
                    className="flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] text-ink-500 dark:text-ink-400 shadow-subtle cursor-wait border border-black/[0.06] dark:border-white/[0.08]"
                  >
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-brass-500" />
                    <span>Preparing Full Brief...</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={toggleTtsPlay}
                    className="btn-gold flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-subtle"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>Listen Full Brief ({languageMeta.shortLabel})</span>
                  </button>
                ))}

              <span
                className={`text-xs font-mono font-medium px-2.5 py-1 rounded-lg border flex items-center space-x-1 ${
                  plan.urgencyClock.level === 'critical'
                    ? 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/25'
                    : 'bg-brass-500/10 text-brass-800 dark:text-brass-300 border-brass-500/25'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>Deadline: {plan.urgencyClock.deadlineText}</span>
              </span>

              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:flex items-center space-x-1 text-xs text-ink-600 dark:text-ink-300 hover:text-ink-950 dark:hover:text-white px-2.5 py-1 rounded-lg border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-obsidian-800"
                title="Print or Save PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Brief</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-5 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center space-x-2 overflow-x-auto text-xs font-medium bg-white dark:bg-obsidian-850">
            <button
              onClick={() => setActiveOutputTab('roadmap')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'roadmap'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Action Roadmap ({plan.roadmap.length} Steps)</span>
            </button>

            <button
              onClick={() => setActiveOutputTab('explanation')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'explanation'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Simple Explanation & Rights</span>
            </button>

            <button
              onClick={() => setActiveOutputTab('timeline')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'timeline'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Case Timeline</span>
            </button>

            <button
              onClick={() => setActiveOutputTab('documents')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'documents'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Evidence Checklist ({plan.documentChecklist.length})</span>
            </button>

            <button
              onClick={() => setActiveOutputTab('followup')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'followup'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Missing Info Questions ({plan.followUpQuestions.length})</span>
            </button>

            <button
              onClick={() => setActiveOutputTab('lawyer_prep')}
              className={`py-2.5 px-3 border-b-2 transition-colors flex items-center space-x-1.5 ${
                activeOutputTab === 'lawyer_prep'
                  ? 'border-brass-500 text-brass-700 dark:text-brass-300 font-bold'
                  : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Lawyer Meeting Prep</span>
            </button>
          </div>

          {/* TAB 1: ACTION ROADMAP */}
          {activeOutputTab === 'roadmap' && (
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
                <p>Follow these concrete, time-sensitive milestones to protect your position under Indian law.</p>
                <span className="font-mono text-[11px] text-brass-700 dark:text-brass-300 font-semibold tracking-wider uppercase">
                  Step-by-Step Pathway
                </span>
              </div>

              <div className="space-y-3">
                {plan.roadmap.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-obsidian-800 flex items-start space-x-4 transition-all hover:border-brass-500/40 shadow-subtle"
                  >
                    {/* Refined brass step badge */}
                    <div className="w-8 h-8 rounded-lg bg-brass-500/10 text-brass-700 dark:text-brass-300 border border-brass-500/20 flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5 shadow-subtle">
                      0{step.stepNumber}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-serif-legal font-bold text-sm sm:text-base text-ink-950 dark:text-white">
                          {step.title}
                        </h4>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-linen-100 dark:bg-obsidian-900 text-ink-700 dark:text-ink-300 border border-black/[0.06] dark:border-white/[0.08]">
                          {step.timeframe}
                        </span>
                      </div>
                      <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Immediate Do's & Don'ts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Immediate Do's:</span>
                  </h4>
                  <ul className="text-xs text-emerald-900 dark:text-emerald-200 space-y-1 list-disc list-inside">
                    {plan.immediateSteps.dos.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] space-y-2">
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider flex items-center space-x-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>What NOT To Do:</span>
                  </h4>
                  <ul className="text-xs text-rose-900 dark:text-rose-200 space-y-1 list-disc list-inside">
                    {plan.immediateSteps.donts.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPLANATION & RIGHTS */}
          {activeOutputTab === 'explanation' && (
            <div className="p-5 sm:p-6 space-y-5">
              <div className="bg-linen-50/70 dark:bg-obsidian-800/60 border border-black/[0.06] dark:border-white/[0.07] rounded-xl p-4 sm:p-5 space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-ink-500 dark:text-ink-400">
                  Plain-Language Legal Explanation ({selectedLanguage}):
                </span>
                <p className="text-sm sm:text-base font-serif-legal font-bold text-ink-950 dark:text-white leading-relaxed">
                  "{plan.plainExplanationLocal}"
                </p>
                <p className="text-xs text-ink-600 dark:text-ink-400 italic pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
                  {plan.plainExplanation}
                </p>
              </div>

              {/* Legal Rights */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-ink-700 dark:text-ink-300 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
                  <span>Your Statutory Rights Under Indian Law:</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {plan.legalRights.map((right, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-obsidian-800 text-xs text-ink-800 dark:text-ink-200 space-y-1.5 shadow-subtle"
                    >
                      <span className="font-mono text-[10px] text-brass-600 dark:text-brass-400 block font-bold">
                        Statutory Right 0{idx + 1}
                      </span>
                      <p className="leading-relaxed">{right}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TIMELINE */}
          {activeOutputTab === 'timeline' && (
            <div className="p-5 sm:p-6 space-y-3">
              <p className="text-xs text-ink-500 dark:text-ink-400 mb-2">
                Chronological sequence reconstructed from your statement to show the chain of events:
              </p>
              {plan.timelineEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-white dark:bg-obsidian-800 border border-black/[0.06] dark:border-white/[0.07] rounded-xl flex items-start space-x-3 text-xs shadow-subtle"
                >
                  <span className="font-mono font-bold text-ink-900 dark:text-ink-100 bg-linen-100 dark:bg-obsidian-900 px-2.5 py-1 rounded-lg border border-black/[0.06] dark:border-white/[0.07] shrink-0">
                    {ev.dateOrStage}
                  </span>
                  <div>
                    <h4 className="font-bold text-ink-950 dark:text-white text-sm">{ev.title}</h4>
                    <p className="text-ink-600 dark:text-ink-400 mt-0.5">{ev.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: EVIDENCE CHECKLIST */}
          {activeOutputTab === 'documents' && (
            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-xs text-ink-500 dark:text-ink-400">
                Collect these essential documents before meeting an advocate or submitting a reply:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {plan.documentChecklist.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white dark:bg-obsidian-800 border border-black/[0.06] dark:border-white/[0.07] rounded-xl space-y-1 shadow-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-ink-950 dark:text-white">{doc.name}</h4>
                      {doc.mandatory && (
                        <span className="font-mono text-[9px] bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/25 px-1.5 py-0.2 rounded font-bold uppercase">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <p className="text-ink-500 dark:text-ink-400 text-[11px]">{doc.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: MISSING INFO QUESTIONS */}
          {activeOutputTab === 'followup' && (
            <div className="p-5 sm:p-6 space-y-4">
              <p className="text-xs text-ink-500 dark:text-ink-400">
                Key missing information or gaps identified in your situation that an advocate will examine:
              </p>
              <div className="space-y-3">
                {plan.followUpQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-obsidian-800 space-y-2 shadow-subtle"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-brass-700 dark:text-brass-300 uppercase tracking-wider">
                        Clarification Point 0{idx + 1}
                      </span>
                    </div>
                    <p className="font-serif-legal font-bold text-sm sm:text-base text-ink-950 dark:text-white">
                      "{q.questionLocal || q.questionEnglish}"
                    </p>
                    <p className="text-xs text-ink-500 dark:text-ink-400">
                      <strong>Why this matters:</strong> {q.whyItMatters}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: LAWYER PREP */}
          {activeOutputTab === 'lawyer_prep' && (
            <div className="p-5 sm:p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <p className="text-ink-500 dark:text-ink-400">
                  Ask these strategic questions during your consultation with an enrolled advocate:
                </p>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn-gold px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-subtle"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Download / Print Sheet</span>
                </button>
              </div>

              <div className="space-y-3">
                {plan.questionsToAskLawyer.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-white dark:bg-obsidian-800 border border-black/[0.06] dark:border-white/[0.07] rounded-xl space-y-1.5 shadow-subtle"
                  >
                    <div className="flex items-start space-x-2">
                      <span className="font-mono font-bold text-brass-700 dark:text-brass-300">Q0{idx + 1}.</span>
                      <div>
                        <h4 className="font-semibold text-ink-950 dark:text-white">{q.question}</h4>
                        {q.questionLocal && q.questionLocal !== q.question && (
                          <p className="text-ink-700 dark:text-ink-300 font-serif-legal text-xs mt-0.5">
                            "{q.questionLocal}"
                          </p>
                        )}
                        <p className="text-ink-500 dark:text-ink-400 text-[11px] mt-1">
                          <strong>Strategic purpose:</strong> {q.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Restrained Legal Information Disclaimer */}
      <div className="border border-black/[0.06] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.02] p-4 rounded-xl text-[11px] text-ink-600 dark:text-ink-400 flex items-start space-x-2.5 transition-colors">
        <AlertCircle className="w-4 h-4 text-ink-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-ink-800 dark:text-ink-200">Legal Information & Preparation Notice: </strong>
          NyayaPath provides automated legal action planning and document organization under Indian Law. It does NOT constitute professional legal representation or advocate-client privilege. Always consult an enrolled Bar Council advocate for representation in court.
        </p>
      </div>
    </div>
  );
}
