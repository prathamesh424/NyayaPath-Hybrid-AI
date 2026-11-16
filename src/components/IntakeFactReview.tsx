'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit2,
  HelpCircle,
  Calendar,
  Users,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Tag,
  AlertCircle,
} from 'lucide-react';
import InferenceSourceBadge from './InferenceSourceBadge';
import { HybridExecutionMetadata } from '@/lib/firebase/aiLogic';

interface IntakeFactReviewProps {
  intakeData: {
    category: string;
    topic: string;
    confirmedFacts: string[];
    parties: string[];
    criticalDates: string[];
    followUpQuestion: string;
    metadata: HybridExecutionMetadata;
  };
  onProceedToFullAnalysis: (reviewedData: {
    confirmedFacts: string[];
    userClarificationAnswer: string;
  }) => void;
  onCancel: () => void;
  isProcessing: boolean;
}

export default function IntakeFactReview({
  intakeData,
  onProceedToFullAnalysis,
  onCancel,
  isProcessing,
}: IntakeFactReviewProps) {
  const [facts, setFacts] = useState<string[]>([...intakeData.confirmedFacts]);
  const [newFact, setNewFact] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleRemoveFact = (index: number) => {
    setFacts(facts.filter((_, i) => i !== index));
  };

  const handleAddFact = () => {
    if (newFact.trim()) {
      setFacts([...facts, newFact.trim()]);
      setNewFact('');
    }
  };

  return (
    <div className="bg-white dark:bg-obsidian-900 border border-black/[0.08] dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-subtle space-y-5 animate-in fade-in-50 duration-200">
      {/* Header with Source Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
        <div>
          <span className="text-xs font-serif font-bold uppercase tracking-wider text-brass-700 dark:text-brass-400">
            Step 1: On-Device Fact Extraction & Review
          </span>
          <h3 className="text-lg font-serif font-bold text-ink-900 dark:text-linen-100 mt-0.5">
            {intakeData.topic || 'Case Intake Summary'}
          </h3>
        </div>

        <InferenceSourceBadge metadata={intakeData.metadata} />
      </div>

      {/* Category & Entities pill */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-brass-500/10 text-brass-800 dark:text-brass-300 border border-brass-500/25">
          <Tag className="w-3.5 h-3.5" />
          <span>{intakeData.category}</span>
        </span>

        {intakeData.parties.length > 0 && (
          <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs bg-black/[0.04] dark:bg-white/[0.06] text-ink-700 dark:text-linen-300 border border-black/[0.06] dark:border-white/[0.08]">
            <Users className="w-3.5 h-3.5 mr-0.5 text-ink-500" />
            <span>Parties: {intakeData.parties.join(', ')}</span>
          </span>
        )}

        {intakeData.criticalDates.length > 0 && (
          <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs bg-black/[0.04] dark:bg-white/[0.06] text-ink-700 dark:text-linen-300 border border-black/[0.06] dark:border-white/[0.08]">
            <Calendar className="w-3.5 h-3.5 mr-0.5 text-ink-500" />
            <span>Timeline: {intakeData.criticalDates.join(', ')}</span>
          </span>
        )}
      </div>

      {/* Confirmed Facts List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-serif font-bold uppercase tracking-wider text-ink-700 dark:text-linen-300 flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Confirmed Facts Extracted by On-Device AI</span>
          </label>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="text-xs text-brass-700 dark:text-brass-400 hover:underline flex items-center space-x-1 font-medium"
          >
            <Edit2 className="w-3 h-3" />
            <span>{isEditing ? 'Done Editing' : 'Edit Facts'}</span>
          </button>
        </div>

        <ul className="space-y-2">
          {facts.map((fact, idx) => (
            <li
              key={idx}
              className="p-3 rounded-xl bg-linen-50 dark:bg-obsidian-950/60 border border-black/[0.05] dark:border-white/[0.06] text-xs text-ink-800 dark:text-linen-200 flex items-start justify-between gap-3"
            >
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-brass-500/15 text-brass-700 dark:text-brass-300 flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{fact}</span>
              </div>
              {isEditing && (
                <button
                  onClick={() => handleRemoveFact(idx)}
                  className="text-red-500 hover:text-red-600 text-xs px-2 py-0.5 rounded hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>

        {isEditing && (
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={newFact}
              onChange={e => setNewFact(e.target.value)}
              placeholder="Add another verified fact..."
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-white dark:bg-obsidian-950 border border-black/[0.1] dark:border-white/[0.1] text-ink-900 dark:text-linen-100"
              onKeyDown={e => e.key === 'Enter' && handleAddFact()}
            />
            <button
              onClick={handleAddFact}
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-brass-500 text-obsidian-950 hover:bg-brass-400"
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* Relevant Follow-up Question Box */}
      {intakeData.followUpQuestion && (
        <div className="p-4 rounded-xl bg-brass-500/10 dark:bg-brass-500/15 border border-brass-500/25 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-serif font-bold text-brass-800 dark:text-brass-300">
            <HelpCircle className="w-4 h-4 text-brass-700 dark:text-brass-400" />
            <span>Important Clarification Question</span>
          </div>

          <p className="text-xs text-ink-800 dark:text-linen-200 leading-relaxed font-medium">
            {intakeData.followUpQuestion}
          </p>

          <input
            type="text"
            value={userAnswer}
            onChange={e => setUserAnswer(e.target.value)}
            placeholder="Type your answer here (e.g. Yes I have bank receipt / No notice received)..."
            className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-obsidian-900 border border-brass-500/30 text-ink-900 dark:text-linen-100 placeholder:text-ink-400"
          />
        </div>
      )}

      {/* Action CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-600 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors"
        >
          Cancel / Start Over
        </button>

        <button
          onClick={() =>
            onProceedToFullAnalysis({
              confirmedFacts: facts,
              userClarificationAnswer: userAnswer,
            })
          }
          disabled={isProcessing}
          className="px-5 py-2.5 rounded-xl text-xs font-serif font-bold bg-obsidian-950 text-linen-50 dark:bg-brass-500 dark:text-obsidian-950 hover:bg-obsidian-900 dark:hover:bg-brass-400 shadow-lifted transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? (
            <span>Generating Action Plan...</span>
          ) : (
            <>
              <span>Generate Legal Roadmap & Brief</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
