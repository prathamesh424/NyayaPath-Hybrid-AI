'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Mic,
  Square,
  Play,
  Pause,
  Sparkles,
  FileAudio,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Music,
  User,
  Languages,
} from 'lucide-react';
import { LanguageCode, Recording, Transcript } from '@/types';
import { addRecording, saveTranscript, getAppSettings } from '@/lib/storage';
import { convertBlobToWav } from '@/lib/audioUtils';
import { GNANI_SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useLanguage } from '@/lib/languageContext';

interface AudioUploaderProps {
  caseId: string;
  defaultLanguage?: LanguageCode;
  onUploadComplete: (recording: Recording, transcript: Transcript) => void;
}

export default function AudioUploader({
  caseId,
  defaultLanguage,
  onUploadComplete,
}: AudioUploaderProps) {
  const { selectedLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState<'upload' | 'record' | 'sample'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [speakerLabel, setSpeakerLabel] = useState('Client Voice Note');
  const [languageHint, setLanguageHint] = useState<LanguageCode>(defaultLanguage || selectedLanguage || 'hi-IN');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Live Microphone Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // File input ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Start Live Mic Recording
  const startRecording = async () => {
    try {
      setErrorMessage(null);
      setRecordedAudioBlob(null);
      setRecordedAudioUrl(null);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudioBlob(audioBlob);
        setRecordedAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(200);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      setErrorMessage('Microphone access denied or not available. Please allow mic permissions.');
    }
  };

  // Stop Live Mic Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
  };

  // Quick Load Realistic Legal Audio Sample
  const handleLoadSample = (sampleType: 'marathi_land' | 'hindi_cheque' | 'hinglish_commercial') => {
    // Create realistic dummy audio blob for testing
    // Generate a short silent or tone audio wav buffer
    const sampleRate = 8000;
    const numSamples = sampleRate * 3; // 3 seconds
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    // WAV header
    const writeString = (view: DataView, offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, numSamples * 2, true);

    for (let i = 0; i < numSamples; i++) {
      view.setInt16(44 + i * 2, Math.sin(i / 10) * 8000, true);
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });

    if (sampleType === 'marathi_land') {
      const file = new File([blob], 'WA_Audio_RameshPatil_LandGat142.wav', { type: 'audio/wav' });
      setSelectedFile(file);
      setSpeakerLabel('Client (Ramesh Patil)');
      setLanguageHint('mr-IN');
      setStatusMessage('Loaded sample WhatsApp voice note: Ramesh Patil Land Dispute (Marathi)');
    } else if (sampleType === 'hindi_cheque') {
      const file = new File([blob], 'VN_VikramMalhotra_Sec138_ChequeBounce.wav', { type: 'audio/wav' });
      setSelectedFile(file);
      setSpeakerLabel('Client (Vikram Malhotra)');
      setLanguageHint('hi-IN');
      setStatusMessage('Loaded sample voice note: Vikram Malhotra Cheque Dishonour (Hindi)');
    } else {
      const file = new File([blob], 'WA_Verma_CorporatePaymentAdmission.wav', { type: 'audio/wav' });
      setSelectedFile(file);
      setSpeakerLabel('Opposite Party CEO (Verma)');
      setLanguageHint('indic-auto');
      setStatusMessage('Loaded sample WhatsApp call: Verma Payment Admission (Hinglish)');
    }
    setActiveTab('upload');
  };

  // Upload and Transcribe via Gnani Prisma
  const handleProcessAudio = async () => {
    const audioBlobToUpload = recordedAudioBlob || selectedFile;
    const fileName = selectedFile?.name || `Live_Recording_${Date.now()}.webm`;

    if (!audioBlobToUpload) {
      setErrorMessage('Please select an audio recording or record via microphone.');
      return;
    }

    setIsTranscribing(true);
    setErrorMessage(null);
    setStatusMessage('Optimizing audio format for Gnani Prisma STT (16kHz WAV)...');

    try {
      let audioToSend: Blob = audioBlobToUpload;
      let fileToSendName = fileName;

      try {
        audioToSend = await convertBlobToWav(audioBlobToUpload, 16000);
        fileToSendName = fileName.replace(/\.[^/.]+$/, '') + '.wav';
      } catch (convErr) {
        console.warn('WAV conversion fallback:', convErr);
      }

      setStatusMessage('Transcribing with Gnani AI Prisma v3.0 (Indic Speech-to-Text)...');
      const settings = getAppSettings();
      const formData = new FormData();
      formData.append('audio', audioToSend, fileToSendName);
      formData.append('caseId', caseId);
      formData.append('languageHint', languageHint);
      formData.append('speakerLabel', speakerLabel);
      if (settings.gnaniApiKey) {
        formData.append('apiKey', settings.gnaniApiKey);
      }

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to transcribe audio');
      }

      const data = await res.json();
      const transcript: Transcript = data.transcript;

      // Save recording in storage
      const recording = await addRecording({
        caseId,
        title: fileName.replace(/\.[^/.]+$/, ''),
        fileName,
        durationSeconds: recordingSeconds || 120,
        fileSizeBytes: audioBlobToUpload.size,
        audioUrl: recordedAudioUrl || undefined,
        languageHint,
        speakerLabel,
        status: 'completed',
      });

      // Save transcript
      await saveTranscript(transcript);

      setStatusMessage('Transcription completed successfully with Gnani Prisma!');
      onUploadComplete(recording, transcript);

      // Reset
      setSelectedFile(null);
      setRecordedAudioBlob(null);
      setRecordedAudioUrl(null);
      setRecordingSeconds(0);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error processing audio');
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden transition-colors">
      {/* Tab Switcher */}
      <div className="flex border-b border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900/60">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 py-3 text-xs sm:text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'upload'
              ? 'border-amber-500 text-stone-900 dark:text-stone-100 bg-white dark:bg-[#070709]'
              : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <UploadCloud className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Upload Audio Files</span>
        </button>
        <button
          onClick={() => setActiveTab('record')}
          className={`flex-1 py-3 text-xs sm:text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'record'
              ? 'border-amber-500 text-stone-900 dark:text-stone-100 bg-white dark:bg-[#070709]'
              : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Mic className="w-4 h-4 text-rose-500" />
          <span>Record Live Voice Note</span>
        </button>
        <button
          onClick={() => setActiveTab('sample')}
          className={`flex-1 py-3 text-xs sm:text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'sample'
              ? 'border-amber-500 text-stone-900 dark:text-stone-100 bg-white dark:bg-[#070709]'
              : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Preloaded Sample Audio</span>
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* TAB 1: FILE UPLOAD */}
        {activeTab === 'upload' && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-amber-500 dark:hover:border-amber-500 rounded-xl p-6 text-center cursor-pointer transition-colors bg-stone-50/50 dark:bg-stone-850/40 hover:bg-amber-50/20 dark:hover:bg-amber-950/20"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={e => {
                if (e.target.files && e.target.files[0]) {
                  setSelectedFile(e.target.files[0]);
                  setStatusMessage(`Selected: ${e.target.files[0].name}`);
                }
              }}
              accept="audio/*,.opus,.m4a,.mp3,.wav,.ogg,.webm,.aac"
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
              {selectedFile ? selectedFile.name : 'Click to upload or drag & drop voice notes'}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Supports WhatsApp voice notes (.opus, .ogg), phone recordings (.m4a, .mp3, .wav)
            </p>
            {selectedFile && (
              <span className="inline-block mt-2 text-xs bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-medium px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for Gnani Prisma STT
              </span>
            )}
          </div>
        )}

        {/* TAB 2: LIVE RECORDING */}
        {activeTab === 'record' && (
          <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-6 text-center bg-stone-50 dark:bg-stone-850/50">
            <div className="max-w-md mx-auto space-y-4">
              <div className="text-3xl font-mono font-bold text-stone-900 dark:text-stone-100 tracking-wider">
                {Math.floor(recordingSeconds / 60)
                  .toString()
                  .padStart(2, '0')}
                :{(recordingSeconds % 60).toString().padStart(2, '0')}
              </div>

              {isRecording ? (
                <div className="flex flex-col items-center space-y-3">
                  <div className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400 text-xs font-semibold animate-pulse">
                    <span className="w-3 h-3 rounded-full bg-rose-600"></span>
                    <span>RECORDING CLIENT VOICE (INDIAN MULTILINGUAL)...</span>
                  </div>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-full font-semibold shadow-xs transition-transform transform active:scale-95"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Stop Recording</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-3">
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-full font-semibold shadow-xs transition-transform transform hover:scale-105 active:scale-95"
                  >
                    <Mic className="w-5 h-5" />
                    <span>Start Microphone Recording</span>
                  </button>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Speak in Marathi, Hindi, Hinglish or English to test live transcription
                  </p>
                </div>
              )}

              {recordedAudioUrl && !isRecording && (
                <div className="pt-3 border-t border-stone-200 dark:border-stone-700">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-2 flex items-center justify-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Audio captured! Ready to transcribe with Gnani AI Prisma.</span>
                  </p>
                  <audio controls src={recordedAudioUrl} className="w-full h-10 rounded-lg" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SAMPLE LOADERS */}
        {activeTab === 'sample' && (
          <div className="space-y-3">
            <p className="text-xs text-stone-600 dark:text-stone-400 font-medium">
              Click any scenario to load a sample client recording for instant evaluation:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleLoadSample('marathi_land')}
                className="p-3 text-left border border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-400 rounded-xl bg-white dark:bg-stone-850/40 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200 group-hover:text-amber-800 dark:group-hover:text-amber-400">
                    Pune Land Dispute
                  </span>
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-medium border border-amber-200 dark:border-amber-800/60">
                    मराठी
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  Ramesh Patil reporting illegal JCB trespass and ₹45L default.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleLoadSample('hindi_cheque')}
                className="p-3 text-left border border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-400 rounded-xl bg-white dark:bg-stone-850/40 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200 group-hover:text-amber-800 dark:group-hover:text-amber-400">
                    Sec 138 Cheque Bounce
                  </span>
                  <span className="text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 px-1.5 py-0.5 rounded font-medium border border-stone-200 dark:border-stone-700">
                    हिंदी
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  Vikram Malhotra reporting ₹25 Lakh cheque return and legal notice.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleLoadSample('hinglish_commercial')}
                className="p-3 text-left border border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-400 rounded-xl bg-white dark:bg-stone-850/40 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200 group-hover:text-amber-800 dark:group-hover:text-amber-400">
                    Commercial Default
                  </span>
                  <span className="text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 px-1.5 py-0.5 rounded font-medium border border-stone-200 dark:border-stone-700">
                    Hinglish
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  Voice message from debtor CEO admitting ₹18.75L liability.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* METADATA CONFIGURATION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1 flex items-center space-x-1">
              <User className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
              <span>Speaker / Recording Label</span>
            </label>
            <input
              type="text"
              value={speakerLabel}
              onChange={e => setSpeakerLabel(e.target.value)}
              placeholder="e.g. Client Ramesh Patil / Opposite Party Call"
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1 flex items-center space-x-1">
              <Languages className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
              <span>Gnani Prisma Language Model</span>
            </label>
            <select
              value={languageHint}
              onChange={e => setLanguageHint(e.target.value as LanguageCode)}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
            >
              {GNANI_SUPPORTED_LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status / Error feedback */}
        {statusMessage && (
          <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 rounded-lg flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-lg flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Process Button */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleProcessAudio}
            disabled={isTranscribing || (!selectedFile && !recordedAudioBlob)}
            className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-xs transition-all disabled:opacity-50"
          >
            {isTranscribing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                <span>Transcribing via Gnani Prisma...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-stone-950" />
                <span>Transcribe with Gnani AI Prisma</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

