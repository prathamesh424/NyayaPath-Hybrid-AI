'use client';

import React, { useState } from 'react';
import {
  FileText,
  Search,
  Copy,
  Check,
  Languages,
  Sparkles,
  Clock,
  User,
  ExternalLink,
} from 'lucide-react';
import { Transcript, TranscriptSegment } from '@/types';
import { getLanguageMeta } from '@/lib/languages';

interface TranscriptViewerProps {
  transcript: Transcript | null;
  onSegmentClick?: (startSeconds: number) => void;
  activeSecond?: number;
}

export default function TranscriptViewer({
  transcript,
  onSegmentClick,
  activeSecond = 0,
}: TranscriptViewerProps) {
  const [viewMode, setViewMode] = useState<'indic' | 'english' | 'split'>('indic');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  if (!transcript) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-8 text-center text-stone-500 dark:text-stone-400 transition-colors">
        <FileText className="w-10 h-10 text-stone-300 dark:text-stone-600 mx-auto mb-2" />
        <p className="text-sm font-medium">No transcript selected or available</p>
        <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
          Upload an audio recording or select a recording above to inspect its Gnani Prisma transcript.
        </p>
      </div>
    );
  }

  const handleCopy = () => {
    const textToCopy = viewMode === 'english' && transcript.textEnglish ? transcript.textEnglish : transcript.textIndic;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getLanguageLabel = (code: string) => {
    return getLanguageMeta(code).label;
  };

  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Filter segments if searching
  const filteredSegments = (transcript.segments || []).filter(seg => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      seg.text.toLowerCase().includes(q) ||
      (seg.textEnglish && seg.textEnglish.toLowerCase().includes(q)) ||
      seg.speaker.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xs overflow-hidden flex flex-col h-full transition-colors">
      {/* Header & Badges */}
      <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-850/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-lg">
            <Languages className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                Gnani AI Prisma Transcript
              </span>
              <span className="text-[11px] bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-semibold px-2 py-0.5 rounded-full border border-stone-200 dark:border-stone-700">
                {getLanguageLabel(transcript.detectedLanguage)}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Confidence: {Math.round(transcript.confidenceScore * 100)}% • {transcript.wordCount} words • Engine: {transcript.provider}
            </p>
          </div>
        </div>

        {/* View mode switcher */}
        <div className="flex items-center space-x-2">
          <div className="bg-stone-200 dark:bg-stone-800 p-0.5 rounded-lg flex text-xs">
            <button
              onClick={() => setViewMode('indic')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                viewMode === 'indic' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Indic Original
            </button>
            <button
              onClick={() => setViewMode('english')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                viewMode === 'english' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              English Translation
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`hidden sm:block px-2.5 py-1 rounded-md font-medium transition-colors ${
                viewMode === 'split' ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Dual View
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors"
            title="Copy Transcript Text"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search keywords, dates, monetary amounts..."
            className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 sm:p-5 overflow-y-auto max-h-[460px] space-y-4">
        {/* If segments exist, display interactive synced conversation blocks */}
        {filteredSegments && filteredSegments.length > 0 ? (
          filteredSegments.map((segment, idx) => {
            const isHighlighted = activeSecond >= segment.start && activeSecond <= segment.end;
            return (
              <div
                key={idx}
                onClick={() => onSegmentClick && onSegmentClick(segment.start)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isHighlighted
                    ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 shadow-xs ring-1 ring-amber-300 dark:ring-amber-600'
                    : 'bg-stone-50/50 dark:bg-stone-850/40 border-stone-200 dark:border-stone-800 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center space-x-1">
                      <User className="w-3 h-3 text-stone-500" />
                      <span>{segment.speaker}</span>
                    </span>
                  </div>
                  <span className="flex items-center space-x-1 text-[11px] font-mono text-stone-500 dark:text-stone-400 bg-white dark:bg-stone-800 px-2 py-0.5 rounded border border-stone-200 dark:border-stone-700">
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>
                      {formatSeconds(segment.start)} - {formatSeconds(segment.end)}
                    </span>
                  </span>
                </div>

                {/* Text render based on viewMode */}
                {viewMode === 'indic' && (
                  <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed font-normal">
                    {segment.text}
                  </p>
                )}

                {viewMode === 'english' && (
                  <p className="text-sm text-stone-800 dark:text-stone-300 leading-relaxed italic">
                    {segment.textEnglish || segment.text}
                  </p>
                )}

                {viewMode === 'split' && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed">{segment.text}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed italic border-t border-stone-200/60 dark:border-stone-800 pt-1">
                      {segment.textEnglish || segment.text}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          /* Full Text View if segments aren't separated */
          <div className="space-y-3">
            {viewMode !== 'english' && (
              <div className="p-4 bg-stone-50 dark:bg-stone-850/60 rounded-xl border border-stone-200 dark:border-stone-800">
                <h4 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-2">
                  Indic Original Transcript
                </h4>
                <p className="text-sm text-stone-900 dark:text-stone-100 leading-relaxed whitespace-pre-wrap">
                  {transcript.textIndic}
                </p>
              </div>
            )}

            {viewMode !== 'indic' && transcript.textEnglish && (
              <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700">
                <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2">
                  English Legal Translation
                </h4>
                <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed italic whitespace-pre-wrap">
                  {transcript.textEnglish}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

