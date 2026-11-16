'use client';

import React, { useState } from 'react';
import {
  Volume2,
  Mic,
  Play,
  Pause,
  Download,
  Share2,
  MessageCircle,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Languages,
  Check,
} from 'lucide-react';
import { FollowUpQuestion } from '@/types';
import { getAppSettings, updateFollowUpQuestion } from '@/lib/storage';

interface VoiceFollowUpProps {
  caseId: string;
  clientPhone?: string;
  clientName?: string;
  questions: FollowUpQuestion[];
  onQuestionUpdated?: () => void;
}

export default function VoiceFollowUp({
  caseId,
  clientPhone = '',
  clientName = 'Client',
  questions,
  onQuestionUpdated,
}: VoiceFollowUpProps) {
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    questions[0]?.id || ''
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrlMap, setAudioUrlMap] = useState<Record<string, string>>({});
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [clientAnswerText, setClientAnswerText] = useState('');
  const [voiceActor, setVoiceActor] = useState('Shivani');

  const selectedQuestion = questions.find(q => q.id === selectedQuestionId) || questions[0];

  // Synthesize Spoken Audio using Gnani Timbre
  const handleGenerateVoice = async (q: FollowUpQuestion) => {
    setIsGenerating(true);
    setErrorMessage(null);
    setStatusMessage('Generating natural voice with Gnani AI Timbre v3.0...');

    try {
      const settings = getAppSettings();
      const textToSpeak = q.questionTextLocal || q.questionTextEnglish;

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          language: q.language || 'hi-IN',
          voice: voiceActor,
          apiKey: settings.gnaniApiKey,
          questionId: q.id,
        }),
      });

      const data = await res.json();

      if (data.success && data.audioDataUrl) {
        setAudioUrlMap(prev => ({ ...prev, [q.id]: data.audioDataUrl }));
        setStatusMessage('Voice question synthesized successfully with Gnani Timbre!');
        await updateFollowUpQuestion(caseId, q.id, {
          ttsAudioUrl: data.audioDataUrl,
          ttsStatus: 'ready',
        });
        if (onQuestionUpdated) onQuestionUpdated();
      } else if (data.useBrowserTTS) {
        // Fallback to Web Speech API
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(data.textToSpeak);
          utterance.lang = data.language === 'indic-auto' ? 'hi-IN' : (data.language || 'hi-IN');
          window.speechSynthesis.speak(utterance);
          setStatusMessage('Speaking via client voice synthesis (Configure Gnani key for Timbre v3.0 studio voice).');
        } else {
          setErrorMessage(data.message || 'Speech synthesis unavailable.');
        }
      } else {
        setErrorMessage(data.error || 'Failed to synthesize speech.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error communicating with TTS service.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Play synthetic audio
  const handlePlayAudio = (qId: string, url: string) => {
    const audio = new Audio(url);
    audio.defaultPlaybackRate = 1.5;
    audio.playbackRate = 1.5;
    audio.onloadedmetadata = () => { audio.playbackRate = 1.5; };
    audio.onplay = () => { audio.playbackRate = 1.5; };
    setCurrentlyPlayingId(qId);
    audio.play();
    audio.onended = () => setCurrentlyPlayingId(null);
  };

  // Save Client's Response to Question
  const handleSaveAnswer = async () => {
    if (!selectedQuestion || !clientAnswerText.trim()) return;

    await updateFollowUpQuestion(caseId, selectedQuestion.id, {
      clientAnswer: clientAnswerText,
      resolved: true,
    });

    setClientAnswerText('');
    setStatusMessage('Client clarification recorded and marked as resolved!');
    if (onQuestionUpdated) onQuestionUpdated();
  };

  // Create WhatsApp Sharing Link
  const getWhatsAppShareLink = (q: FollowUpQuestion) => {
    const cleanPhone = clientPhone.replace(/[^0-9]/g, '');
    const message = `Namaskar ${clientName},\n\nFrom Adv. Ashish Deshpande's chamber regarding your case file:\n\n*Question:* ${q.questionTextLocal || q.questionTextEnglish}\n\n*English Translation:* ${q.questionTextEnglish}\n\nPlease reply with your response or send a voice note at your convenience.`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xs overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-850/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500 text-stone-950 rounded-lg shadow-xs">
            <Volume2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-2">
              <span>Gnani AI Timbre • Multilingual Voice Follow-up</span>
              <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 px-2 py-0.5 rounded-full font-mono">
                Timbre v3.0
              </span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Converts complex legal questions into natural Indian voice audio in Marathi & Hindi to send to clients
            </p>
          </div>
        </div>

        {/* Voice Selector */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-stone-500 dark:text-stone-400 font-medium">Timbre Voice:</span>
          <select
            value={voiceActor}
            onChange={e => setVoiceActor(e.target.value)}
            className="bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-2.5 py-1 text-stone-800 dark:text-stone-200 font-medium focus:outline-none focus:border-amber-500"
          >
            <option value="Shivani">Shivani (Female, Clear & Natural)</option>
            <option value="Kalpana">Kalpana (Female, Expressive)</option>
            <option value="Lakshmi">Lakshmi (Female, Warm)</option>
            <option value="Avinash">Avinash (Male, Professional)</option>
            <option value="Devansh">Devansh (Male, Calm)</option>
            <option value="Shubham">Shubham (Male, Deep)</option>
            <option value="Prakash">Prakash (Male, Clear)</option>
            <option value="Yashraj">Yashraj (Male, Confident)</option>
          </select>
        </div>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Question Picker (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider">
            Select Follow-Up Question:
          </p>
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const isSelected = q.id === selectedQuestion?.id;
              const hasAudio = Boolean(audioUrlMap[q.id] || q.ttsAudioUrl);
              return (
                <div
                  key={q.id || idx}
                  onClick={() => setSelectedQuestionId(q.id)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 shadow-xs ring-1 ring-amber-300 dark:ring-amber-600'
                      : 'bg-stone-50/50 dark:bg-stone-850/40 border-stone-200 dark:border-stone-800 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold font-mono text-stone-600 dark:text-stone-400">
                      Q#{idx + 1} • {q.language}
                    </span>
                    <div className="flex items-center space-x-1.5">
                      {hasAudio && (
                        <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded font-medium flex items-center space-x-0.5">
                          <Volume2 className="w-2.5 h-2.5" />
                          <span>Voice Ready</span>
                        </span>
                      )}
                      {q.resolved && (
                        <span className="text-[10px] bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-1.5 py-0.2 rounded font-medium">
                          Resolved
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-stone-900 dark:text-stone-100 line-clamp-2">
                    {q.questionTextLocal || q.questionTextEnglish}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Audio Synthesizer & Client Action (7 cols) */}
        <div className="lg:col-span-7 bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-5">
          {selectedQuestion ? (
            <>
              {/* Question card */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Target Speech Text ({selectedQuestion.language})
                  </span>
                  <span className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 px-2 py-0.5 rounded-full font-medium">
                    Native Accent Synthesizer
                  </span>
                </div>

                <p className="text-base font-semibold text-stone-900 dark:text-stone-100 leading-relaxed font-sans">
                  "{selectedQuestion.questionTextLocal || selectedQuestion.questionTextEnglish}"
                </p>

                <p className="text-xs text-stone-500 dark:text-stone-400 italic border-t border-stone-100 dark:border-stone-800 pt-2">
                  English meaning: {selectedQuestion.questionTextEnglish}
                </p>

                {/* Synthesis Action */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateVoice(selectedQuestion)}
                    disabled={isGenerating}
                    className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs px-4 py-2 rounded-lg shadow-xs transition-all disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Synthesizing Voice...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Convert to Voice (Gnani Timbre)</span>
                      </>
                    )}
                  </button>

                  {/* Play synthesized audio if ready */}
                  {(audioUrlMap[selectedQuestion.id] || selectedQuestion.ttsAudioUrl) && (
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayAudio(
                            selectedQuestion.id,
                            audioUrlMap[selectedQuestion.id] || selectedQuestion.ttsAudioUrl!
                          )
                        }
                        className="flex items-center space-x-1.5 bg-stone-900 hover:bg-stone-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white dark:text-amber-400 dark:border dark:border-zinc-700 text-xs font-semibold px-3 py-2 rounded-lg shadow-xs transition-colors"
                      >
                        {currentlyPlayingId === selectedQuestion.id ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            <span>Playing Voice...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            <span>Listen to Voice</span>
                          </>
                        )}
                      </button>

                      <a
                        href={audioUrlMap[selectedQuestion.id] || selectedQuestion.ttsAudioUrl}
                        download={`BaatSeBrief_FollowUp_Q${selectedQuestion.questionNumber}.wav`}
                        className="p-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 rounded-lg transition-colors border border-stone-200 dark:border-stone-700"
                        title="Download .wav Audio File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Status / feedback */}
              {statusMessage && (
                <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-2.5 rounded-lg flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}
              {errorMessage && (
                <div className="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-2.5 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Share via WhatsApp */}
              <div className="flex items-center justify-between p-3.5 bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/60 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-300 flex items-center space-x-1.5">
                    <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Send Query to Client on WhatsApp</span>
                  </h4>
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-400 mt-0.5">
                    Recipient: {clientName} ({clientPhone || 'No phone registered'})
                  </p>
                </div>
                <a
                  href={getWhatsAppShareLink(selectedQuestion)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Open WhatsApp</span>
                </a>
              </div>

              {/* Record Client Response */}
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider">
                  Record Client's Answer / Clarification:
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={clientAnswerText}
                    onChange={e => setClientAnswerText(e.target.value)}
                    placeholder="e.g. Client confirmed they only signed plain paper receipt, no stamp paper."
                    className="flex-1 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleSaveAnswer}
                    disabled={!clientAnswerText.trim()}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold text-xs rounded-lg transition-colors flex items-center space-x-1 shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-stone-950 stroke-[3]" />
                    <span>Resolve Gap</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-stone-400">Select a question to generate voice follow-up.</p>
          )}
        </div>
      </div>
    </div>
  );
}

