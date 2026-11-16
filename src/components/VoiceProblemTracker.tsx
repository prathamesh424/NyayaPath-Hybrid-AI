'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Languages,
  Calendar,
  Coins,
  FileText,
  User,
  Plus,
  HelpCircle,
  Scale,
  RefreshCw,
  FolderPlus,
} from 'lucide-react';
import { LanguageCode, VoiceIntakeSession, VoiceIntakeTurn, Case } from '@/types';
import { getAppSettings, createCase, saveTranscript, addRecording } from '@/lib/storage';
import { useAuth } from '@/lib/authContext';
import { useRouter } from 'next/navigation';
import { convertBlobToWav } from '@/lib/audioUtils';
import { GNANI_SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useLanguage } from '@/lib/languageContext';

interface VoiceProblemTrackerProps {
  onCaseCreated?: (newCase: Case) => void;
  onClose?: () => void;
}

export default function VoiceProblemTracker({ onCaseCreated, onClose }: VoiceProblemTrackerProps) {
  const router = useRouter();
  const { user } = useAuth();
  const advocateName = user?.fullName || 'Advocate';
  const { selectedLanguage: speakingLanguage, setLanguage: setSpeakingLanguage } = useLanguage();

  const [session, setSession] = useState<VoiceIntakeSession>({
    id: `session-${Date.now()}`,
    title: 'New Client Audio Consultation',
    clientName: '',
    clientPhone: '',
    clientLanguage: 'indic-auto',
    caseType: 'property_dispute',
    courtJurisdiction: 'Civil Court, Senior Division',
    status: 'active',
    turns: [],
    extractedFacts: [],
    extractedDates: [],
    identifiedAmounts: [],
    detectedGaps: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'conversation' | 'facts' | 'timeline' | 'gaps'>('conversation');
  const [currentSpeaker, setCurrentSpeaker] = useState<'client' | 'advocate'>('client');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [speakingAudioPlaying, setSpeakingAudioPlaying] = useState<string | null>(null);

  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.turns]);

  // Start Live Microphone Recording
  const startRecording = async () => {
    try {
      setFeedbackMessage(null);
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
        await processSpokenTurn(audioBlob);
      };

      mediaRecorder.start(200);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      setFeedbackMessage('Microphone access denied. Please allow microphone permissions in your browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  // Process and Transcribe the audio chunk via Gnani Prisma & live reasoning
  const processSpokenTurn = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setFeedbackMessage('Transcribing speech with Gnani AI Prisma v3.0...');

    try {
      const settings = getAppSettings();
      // Convert browser WebM recording into 16kHz WAV for Gnani Prisma STT
      const wavBlob = await convertBlobToWav(audioBlob, 16000);

      const formData = new FormData();
      formData.append('audio', wavBlob, `voice_intake_${Date.now()}.wav`);
      formData.append('languageHint', speakingLanguage);
      formData.append('speakerLabel', currentSpeaker === 'client' ? 'Client' : advocateName);
      if (settings.gnaniApiKey) formData.append('apiKey', settings.gnaniApiKey);

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const errMsg = data.error || 'Failed to transcribe spoken audio';
        if (res.status === 422 || errMsg.toLowerCase().includes('no distinct speech')) {
          setFeedbackMessage('No distinct voice captured. Please hold your microphone closer and speak clearly.');
          return;
        }
        throw new Error(errMsg);
      }

      const transcriptText = data.transcript?.textIndic;
      if (!transcriptText || transcriptText.trim() === '') {
        setFeedbackMessage('No speech detected in recording. Please tap microphone and speak again.');
        return;
      }
      const englishText = data.transcript?.textEnglish;

      // Add to session turns
      const newTurn: VoiceIntakeTurn = {
        id: `turn-${Date.now()}`,
        speaker: currentSpeaker,
        text: transcriptText,
        textEnglish: englishText,
        audioUrl: URL.createObjectURL(wavBlob),
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };

      // Analyze speech on the fly to extract facts, dates, rupee amounts & gaps
      analyzeSpokenTurnLocally(newTurn, transcriptText);

      setFeedbackMessage('Voice statement recorded and added to problem tracker!');
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('no distinct speech')) {
        setFeedbackMessage('No speech heard. Please speak closer to your microphone and try again.');
      } else {
        setFeedbackMessage(`Notice: ${msg || 'Failed to process audio'}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Fast on-the-fly Legal Fact Extraction for the living consultation
  const analyzeSpokenTurnLocally = (turn: VoiceIntakeTurn, text: string) => {
    const rupeeMatches = text.match(/(?:₹|Rs\.?|रु\.?|रुपये|लाख|करोड)\s*([0-9,]+(?:\s*(?:लाख|करोड|Lakh|Crore|L|Cr))?)/gi) || [];
    const dateMatches = text.match(/\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|जानेवारी|फेब्रुवारी|मार्च|एप्रिल|ऑगस्ट|सप्टेंबर|ऑक्टोबर)[a-z]*|\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})\b/gi) || [];

    setSession(prev => {
      const updatedTurns = [...prev.turns, turn];

      // New facts
      const newFact = {
        id: `fact-${Date.now()}`,
        text: `Statement from ${turn.speaker === 'client' ? 'Client' : 'Advocate'}: "${text.slice(0, 150)}${text.length > 150 ? '...' : ''}"`,
        category: turn.speaker === 'client' ? 'admitted' : 'procedural',
      };

      // New amounts
      const combinedAmounts = Array.from(new Set([...prev.identifiedAmounts, ...rupeeMatches]));

      // New dates
      const newDates = dateMatches.map(d => ({
        date: d,
        description: `Mentioned in voice recording at ${turn.timestamp}`,
      }));

      // Detect potential gap / question if client mentions cheque or land
      let newGaps = [...prev.detectedGaps];
      const lower = text.toLowerCase();
      if ((lower.includes('cheque') || lower.includes('चेक') || lower.includes('बँक')) && !newGaps.some(g => g.id === 'gap-cheque')) {
        newGaps.push({
          id: 'gap-cheque',
          question: 'Do you have the bank return memo confirming why the cheque was dishonoured?',
          questionLocal: 'बँकेने चेक का परत केला याचे कारण दर्शवणारा रिटर्न मेमो (Bank Memo) तुमच्याकडे आहे का?',
          language: speakingLanguage,
          isAnswered: false,
        });
      }
      if ((lower.includes('जमीन') || lower.includes('गट') || lower.includes('plot')) && !newGaps.some(g => g.id === 'gap-712')) {
        newGaps.push({
          id: 'gap-712',
          question: 'Is your name updated on the official 7/12 (Satbara) extract of this land?',
          questionLocal: 'या जमिनीच्या अधिकृत ७/१२ (सातबारा) उताऱ्यावर तुमचे नाव नोंदलेले आहे का?',
          language: speakingLanguage,
          isAnswered: false,
        });
      }

      return {
        ...prev,
        turns: updatedTurns,
        extractedFacts: [...prev.extractedFacts, newFact],
        identifiedAmounts: combinedAmounts,
        extractedDates: [...prev.extractedDates, ...newDates],
        detectedGaps: newGaps,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  // Convert Living Session into a permanent Case
  const handleConvertToCase = async () => {
    if (session.turns.length === 0) {
      setFeedbackMessage('Please record at least one statement before converting to a case.');
      return;
    }

    const clientName = session.clientName || 'Client (Voice Intake)';
    const summaryText = session.turns.map(t => `${t.speaker === 'client' ? clientName : advocateName}: ${t.text}`).join('\n\n');

    const created = await createCase({
      caseNumber: `CS/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`,
      title: session.title || `${clientName} Legal Dispute Consultation`,
      clientName,
      clientPhone: session.clientPhone || '+91 98220 00000',
      clientLanguage: speakingLanguage,
      caseType: session.caseType,
      courtJurisdiction: session.courtJurisdiction,
      advocateName,
      status: 'active',
      summary: summaryText,
    });

    if (onCaseCreated) onCaseCreated(created);
    router.push(`/cases/${created.id}`);
  };

  // Speak AI follow-up using Gnani Timbre
  const handleSpeakGapQuestion = async (gap: any) => {
    setSpeakingAudioPlaying(gap.id);
    try {
      const settings = getAppSettings();
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: gap.questionLocal || gap.question,
          language: gap.language || 'mr-IN',
          voice: 'Shivani',
          apiKey: settings.gnaniApiKey,
        }),
      });
      const data = await res.json();
      if (data.audioDataUrl) {
        const audio = new Audio(data.audioDataUrl);
        audio.play();
        audio.onended = () => setSpeakingAudioPlaying(null);
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(gap.questionLocal || gap.question);
        utterance.lang = gap.language === 'indic-auto' ? 'hi-IN' : (gap.language || 'hi-IN');
        window.speechSynthesis.speak(utterance);
        utterance.onend = () => setSpeakingAudioPlaying(null);
      }
    } catch (e) {
      setSpeakingAudioPlaying(null);
    }
  };

  return (
    <div className="bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden max-w-5xl mx-auto transition-colors">
      {/* Top Header */}
      <div className="bg-stone-900 dark:bg-black text-stone-100 p-5 border-b border-stone-800 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs">
            <Mic className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-serif font-bold text-stone-100">
                Live Problem Voice Tracker (बातचीत)
              </h2>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-mono animate-pulse">
                Live Intake
              </span>
            </div>
            <p className="text-xs text-stone-400">
              Speak client problem in Marathi, Hindi, or Hinglish • Automatically tracks facts, dates & gaps
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleConvertToCase}
            disabled={session.turns.length === 0}
            className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-xs transition-all disabled:opacity-40"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Convert to Formal Case File</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-white text-xs px-2.5 py-1.5 rounded-lg bg-stone-800 border border-stone-700"
            >
              Exit
            </button>
          )}
        </div>
      </div>

      {/* Client Quick Metadata Bar */}
      <div className="bg-stone-50 dark:bg-stone-850/70 border-b border-stone-200 dark:border-stone-800 p-3 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 flex-1 min-w-[200px]">
          <span className="text-stone-500 dark:text-stone-400 font-medium">Client Name:</span>
          <input
            type="text"
            value={session.clientName}
            onChange={e => setSession({ ...session, clientName: e.target.value })}
            placeholder="e.g. Ramesh Patil"
            className="bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded px-2.5 py-1 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500 flex-1 max-w-xs"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-stone-500 dark:text-stone-400 font-medium">Spoken Language:</span>
          <select
            value={speakingLanguage}
            onChange={e => setSpeakingLanguage(e.target.value as LanguageCode)}
            className="bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded px-2 py-1 text-xs text-stone-800 dark:text-stone-200 font-medium focus:outline-none focus:border-amber-500"
          >
            {GNANI_SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-stone-500 dark:text-stone-400 font-medium">Speaker Turn:</span>
          <div className="bg-stone-200 dark:bg-stone-800 p-0.5 rounded flex text-xs">
            <button
              type="button"
              onClick={() => setCurrentSpeaker('client')}
              className={`px-2.5 py-0.5 rounded font-semibold transition-colors ${
                currentSpeaker === 'client' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              Client
            </button>
            <button
              type="button"
              onClick={() => setCurrentSpeaker('advocate')}
              className={`px-2.5 py-0.5 rounded font-semibold transition-colors ${
                currentSpeaker === 'advocate' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              Advocate
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Left = Conversation & Mic, Right = Living Problem Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Left Column (7 cols): Voice Stream & Live Audio Input */}
        <div className="lg:col-span-7 border-r border-stone-200 dark:border-stone-800 flex flex-col justify-between bg-stone-50/40 dark:bg-stone-900/40">
          {/* Conversation stream */}
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[380px] flex-1">
            {session.turns.length === 0 ? (
              <div className="text-center py-12 text-stone-400 dark:text-stone-500 space-y-3">
                <Mic className="w-10 h-10 text-stone-300 dark:text-stone-600 mx-auto" />
                <h4 className="text-sm font-bold text-stone-700 dark:text-stone-300">No voice statements recorded yet</h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                  Tap the microphone button below and talk freely in Marathi, Hindi, or Hinglish.
                  Gnani Prisma will transcribe your statements and track the legal problem in real time.
                </p>
              </div>
            ) : (
              session.turns.map(turn => (
                <div
                  key={turn.id}
                  className={`flex flex-col ${
                    turn.speaker === 'advocate' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 mb-1 text-[11px] text-stone-500 dark:text-stone-400">
                    <span className="font-bold text-stone-700 dark:text-stone-300">
                      {turn.speaker === 'advocate' ? advocateName : session.clientName || 'Client'}
                    </span>
                    <span>•</span>
                    <span className="font-mono">{turn.timestamp}</span>
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl max-w-md text-xs sm:text-sm leading-relaxed shadow-xs ${
                      turn.speaker === 'advocate'
                        ? 'bg-stone-900 text-stone-50 dark:bg-zinc-850 dark:text-amber-300 dark:border dark:border-zinc-700 rounded-tr-none'
                        : 'bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-stone-100 rounded-tl-none'
                    }`}
                  >
                    <p className="font-sans whitespace-pre-wrap">{turn.text}</p>
                    {turn.textEnglish && turn.speaker === 'client' && (
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 italic mt-1.5 pt-1.5 border-t border-stone-100 dark:border-stone-700">
                        Meaning: {turn.textEnglish}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Feedback banner */}
          {feedbackMessage && (
            <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-300 flex items-center justify-between">
              <span>{feedbackMessage}</span>
              <button onClick={() => setFeedbackMessage(null)} className="text-amber-700 dark:text-amber-400 font-bold ml-2">
                ×
              </button>
            </div>
          )}

          {/* Bottom Voice Recording Controller */}
          <div className="p-4 bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-md transition-transform transform active:scale-95 animate-pulse"
                >
                  <Square className="w-4 h-4 fill-white" />
                  <span>
                    Stop & Transcribe ({Math.floor(recordingSeconds / 60)}:
                    {(recordingSeconds % 60).toString().padStart(2, '0')})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={isProcessing}
                  className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xs transition-transform transform hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Transcribing via Gnani Prisma...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Tap to Speak Problem</span>
                    </>
                  )}
                </button>
              )}

              <span className="text-[11px] text-stone-500 dark:text-stone-400 hidden sm:inline">
                {isRecording ? 'Listening in Marathi / Hindi...' : 'Powered by Gnani AI Prisma'}
              </span>
            </div>

            <div className="text-[11px] text-stone-400 dark:text-stone-500 font-mono">
              {session.turns.length} Turn(s) recorded
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Live Living Problem Tracker State */}
        <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between bg-white dark:bg-stone-900 space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-2">
              <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Live Problem Tracker (लाइव ट्रैकर)</span>
              </h3>
              <span className="text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 px-2 py-0.5 rounded font-mono">
                Auto-Updating
              </span>
            </div>

            {/* Extracted Rupee Sums & Claims */}
            <div className="bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase flex items-center space-x-1">
                <Coins className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>Monetary Figures Mentioned</span>
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {session.identifiedAmounts.length === 0 ? (
                  <span className="text-xs text-stone-400 dark:text-stone-500 italic">No figures spoken yet</span>
                ) : (
                  session.identifiedAmounts.map((amt, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-mono font-bold bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-950 dark:text-stone-100 px-2.5 py-0.5 rounded shadow-xs"
                    >
                      {amt}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Extracted Dates */}
            <div className="bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase flex items-center space-x-1">
                <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>Key Dates & Timeline Triggers</span>
              </span>
              <div className="space-y-1 pt-1 max-h-24 overflow-y-auto">
                {session.extractedDates.length === 0 ? (
                  <span className="text-xs text-stone-400 dark:text-stone-500 italic">No dates identified yet</span>
                ) : (
                  session.extractedDates.map((d, idx) => (
                    <div key={idx} className="text-xs text-stone-800 dark:text-stone-200 flex justify-between">
                      <span className="font-mono font-bold text-stone-950 dark:text-stone-100">{d.date}</span>
                      <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate ml-2">{d.description}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* AI Detected Legal Gaps & Voice Follow-up Prompts */}
            <div className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 rounded-xl p-3 space-y-2">
              <span className="text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase flex items-center space-x-1">
                <HelpCircle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>Detected Gaps (Ask Client Now)</span>
              </span>

              {session.detectedGaps.length === 0 ? (
                <p className="text-xs text-stone-500 dark:text-stone-400 italic">
                  Keep speaking; AI will identify statutory gaps and suggest follow-up questions.
                </p>
              ) : (
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {session.detectedGaps.map(gap => (
                    <div key={gap.id} className="p-2.5 bg-white dark:bg-stone-800 border border-amber-200 dark:border-stone-700 rounded-lg space-y-1">
                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">{gap.questionLocal || gap.question}</p>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => handleSpeakGapQuestion(gap)}
                          className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 flex items-center space-x-1"
                        >
                          <Volume2 className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>{speakingAudioPlaying === gap.id ? 'Speaking...' : 'Play Voice (Gnani Timbre)'}</span>
                        </button>
                        <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">Unanswered</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Extracted Facts Count */}
            <div className="text-xs text-stone-600 dark:text-stone-300 flex items-center justify-between p-2.5 bg-stone-50 dark:bg-stone-850/60 rounded-lg">
              <span>Extracted Material Facts:</span>
              <span className="font-bold text-stone-900 dark:text-stone-100 font-mono">{session.extractedFacts.length}</span>
            </div>
          </div>

          {/* Quick Convert Button */}
          <div className="pt-2">
            <button
              onClick={handleConvertToCase}
              disabled={session.turns.length === 0}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2 disabled:opacity-40"
            >
              <FileText className="w-4 h-4 text-stone-950" />
              <span>Compile into Court Case File</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

