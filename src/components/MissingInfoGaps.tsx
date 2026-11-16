'use client';

import React from 'react';
import {
  AlertTriangle,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  FileQuestion,
  Scale,
  Sparkles,
} from 'lucide-react';
import { FollowUpQuestion } from '@/types';

interface MissingInfoGapsProps {
  questions: FollowUpQuestion[];
  onSelectQuestionForVoice?: (question: FollowUpQuestion) => void;
  onResolveQuestion?: (questionId: string) => void;
}

export default function MissingInfoGaps({
  questions,
  onSelectQuestionForVoice,
  onResolveQuestion,
}: MissingInfoGapsProps) {
  const unresolved = questions.filter(q => !q.resolved);
  const resolved = questions.filter(q => q.resolved);

  const getCategoryBadge = (category: FollowUpQuestion['category']) => {
    switch (category) {
      case 'statutory_gap':
        return {
          label: 'Statutory Precondition Gap',
          className: 'bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
        };
      case 'contradiction':
        return {
          label: 'Voice Note Contradiction',
          className: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
        };
      case 'evidence_missing':
        return {
          label: 'Critical Evidence Missing',
          className: 'bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
        };
      case 'timeline_clarity':
        return {
          label: 'Limitation / Timeline Ambiguity',
          className: 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-700',
        };
      default:
        return {
          label: 'Information Gap',
          className: 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-300 border-stone-200 dark:border-stone-700',
        };
    }
  };

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xs overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-850/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Missing Information & Legal Gaps</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Identifies legal vulnerabilities, inconsistencies, and creates targeted client follow-up queries
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800/60">
            {unresolved.length} Critical Gaps Active
          </span>
          {resolved.length > 0 && (
            <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
              {resolved.length} Resolved
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {questions.length === 0 ? (
          <div className="text-center py-8 text-stone-400 dark:text-stone-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">No legal gaps detected</p>
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
              Transcripts contain consistent details for court pleadings.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const catBadge = getCategoryBadge(q.category);
              return (
                <div
                  key={q.id || idx}
                  className={`border rounded-xl p-4 transition-all ${
                    q.resolved
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                      : 'bg-white dark:bg-stone-850/60 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 shadow-xs'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono font-bold text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded">
                        Gap #{idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${catBadge.className}`}
                      >
                        {catBadge.label}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {q.resolved ? (
                        <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Client Clarified</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => onResolveQuestion && onResolveQuestion(q.id)}
                          className="text-xs text-stone-500 dark:text-stone-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium px-2 py-1 rounded hover:bg-emerald-50 dark:hover:bg-stone-800 transition-colors"
                        >
                          Mark as Resolved
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Question and Rationale */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {q.questionTextEnglish}
                    </h4>

                    {q.questionTextLocal && (
                      <p className="text-xs font-medium text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 p-2.5 rounded-lg">
                        <span className="text-stone-500 dark:text-stone-400 text-[10px] block uppercase font-mono mb-0.5">
                          Client Language Version ({q.language}):
                        </span>
                        {q.questionTextLocal}
                      </p>
                    )}

                    <div className="text-xs text-rose-900 dark:text-rose-200 bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 p-2.5 rounded-lg flex items-start space-x-2">
                      <Scale className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-rose-900 dark:text-rose-300">Legal Consequence / Risk: </span>
                        <span>{q.rationale}</span>
                      </div>
                    </div>

                    {q.clientAnswer && (
                      <div className="text-xs text-emerald-950 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 p-2.5 rounded-lg">
                        <span className="font-bold text-emerald-900 dark:text-emerald-300 block mb-0.5">
                          Client Response on Record:
                        </span>
                        <span>{q.clientAnswer}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Bar */}
                  <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                    <span className="text-[11px] text-stone-400 dark:text-stone-500">
                      Send as natural Indic voice note via Gnani AI Timbre
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectQuestionForVoice && onSelectQuestionForVoice(q)}
                      className="flex items-center space-x-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-stone-950 px-3 py-1.5 rounded-lg shadow-xs transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate Voice Follow-up</span>
                      <ArrowRight className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

