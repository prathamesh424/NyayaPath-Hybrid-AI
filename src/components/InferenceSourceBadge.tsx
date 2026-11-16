'use client';

import React from 'react';
import { Cpu, Cloud, Zap, ShieldCheck, HelpCircle } from 'lucide-react';
import { HybridExecutionMetadata } from '@/lib/firebase/aiLogic';

interface InferenceSourceBadgeProps {
  metadata?: HybridExecutionMetadata | null;
  className?: string;
  showDetails?: boolean;
}

export default function InferenceSourceBadge({
  metadata,
  className = '',
  showDetails = true,
}: InferenceSourceBadgeProps) {
  if (!metadata) return null;

  const isLocal = metadata.inferenceSource === 'on_device';

  return (
    <div className={`inline-flex flex-col space-y-1 ${className}`}>
      <div className="inline-flex items-center space-x-2">
        <span
          className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold tracking-tight border shadow-2xs ${
            isLocal
              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35'
              : 'bg-brass-500/15 text-brass-800 dark:text-brass-300 border-brass-500/35'
          }`}
          title={metadata.reason}
        >
          {isLocal ? (
            <Cpu className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.2]" />
          ) : (
            <Cloud className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400 stroke-[2.2]" />
          )}

          <span>{isLocal ? '⚡ On-Device AI (Gemini Nano)' : `☁️ Cloud AI (${metadata.modelName})`}</span>

          <span className="opacity-40">•</span>

          <span className="flex items-center space-x-0.5 text-[10px] font-normal">
            <Zap className="w-2.5 h-2.5" />
            <span>{metadata.latencyMs}ms</span>
          </span>
        </span>

        {isLocal && (
          <span className="hidden sm:inline-flex items-center space-x-1 text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
            <ShieldCheck className="w-3 h-3" />
            <span>100% Private</span>
          </span>
        )}
      </div>

      {showDetails && metadata.reason && (
        <p className="text-[10px] text-ink-500 dark:text-linen-400 italic leading-snug pl-1">
          {metadata.reason}
        </p>
      )}
    </div>
  );
}
