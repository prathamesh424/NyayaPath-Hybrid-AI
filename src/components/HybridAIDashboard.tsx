'use client';

import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Cloud,
  ShieldCheck,
  Zap,
  Info,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { checkOnDeviceCapabilities, OnDeviceCapabilities, HybridExecutionMetadata } from '@/lib/firebase/aiLogic';

interface HybridAIDashboardProps {
  currentExecution?: HybridExecutionMetadata | null;
  selectedMode: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud';
  onModeChange: (mode: 'prefer_on_device' | 'only_on_device' | 'only_in_cloud') => void;
  cloudConsent: boolean;
  onConsentChange: (consented: boolean) => void;
  className?: string;
}

export default function HybridAIDashboard({
  currentExecution,
  selectedMode,
  onModeChange,
  cloudConsent,
  onConsentChange,
  className = '',
}: HybridAIDashboardProps) {
  const [capabilities, setCapabilities] = useState<OnDeviceCapabilities | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const refreshCapabilities = async () => {
    setIsChecking(true);
    try {
      const caps = await checkOnDeviceCapabilities();
      setCapabilities(caps);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    refreshCapabilities();
  }, []);

  const isOnDeviceActive = currentExecution?.inferenceSource === 'on_device';

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isOnDeviceActive
          ? 'bg-emerald-950/20 border-emerald-500/30 dark:bg-emerald-950/30 dark:border-emerald-500/40'
          : 'bg-white/80 dark:bg-obsidian-900/90 border-black/[0.08] dark:border-white/[0.08]'
      } shadow-subtle ${className}`}
    >
      {/* Top Banner Bar */}
      <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              isOnDeviceActive
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-brass-500/15 text-brass-700 dark:text-brass-300 border-brass-500/30'
            }`}
          >
            {isOnDeviceActive ? <Cpu className="w-5 h-5 stroke-[2.2]" /> : <Cloud className="w-5 h-5 stroke-[2.2]" />}
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-serif font-bold uppercase tracking-wider text-ink-900 dark:text-linen-100">
                Firebase AI Logic
              </span>
              <span
                className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                  isOnDeviceActive
                    ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40'
                    : 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isOnDeviceActive ? 'bg-emerald-500 animate-pulse' : 'bg-sky-500'}`} />
                <span>{isOnDeviceActive ? '⚡ On-Device AI' : '☁️ Cloud AI'}</span>
              </span>
            </div>

            <p className="text-[11px] text-ink-500 dark:text-linen-400 mt-0.5">
              {currentExecution
                ? currentExecution.reason
                : capabilities?.supported
                ? 'Chrome Built-in AI ready. Suitable legal tasks run privately on your device.'
                : 'Hybrid routing active: On-device attempted with automated cloud fallback.'}
            </p>
          </div>
        </div>

        {/* Quick Controls */}
        <div className="flex items-center space-x-2 ml-auto">
          {/* Latency badge if available */}
          {currentExecution && (
            <span className="hidden sm:inline-flex items-center px-2 py-1 rounded-md text-[11px] font-mono font-medium bg-black/[0.04] dark:bg-white/[0.06] text-ink-600 dark:text-linen-300">
              <Zap className="w-3 h-3 text-brass-600 dark:text-brass-400 mr-1" />
              {currentExecution.latencyMs}ms
            </span>
          )}

          {/* Mode Pill Dropdown Toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-black/[0.05] dark:bg-white/[0.07] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-ink-800 dark:text-linen-200 transition-colors"
          >
            <span className="text-[11px] font-mono">
              {selectedMode === 'prefer_on_device'
                ? '⚡ Hybrid (Prefer Local)'
                : selectedMode === 'only_on_device'
                ? '🔒 Local Only'
                : '☁️ Cloud Only'}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Details & Controls Drawer */}
      {isExpanded && (
        <div className="border-t border-black/[0.06] dark:border-white/[0.08] p-4 bg-linen-50/50 dark:bg-obsidian-950/40 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. Inference Mode Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-serif font-bold uppercase tracking-wider text-ink-500 dark:text-linen-400">
                Inference Strategy
              </label>
              <div className="space-y-1">
                <button
                  onClick={() => onModeChange('prefer_on_device')}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between border ${
                    selectedMode === 'prefer_on_device'
                      ? 'bg-brass-500/15 border-brass-500/40 text-brass-800 dark:text-brass-300 font-semibold'
                      : 'border-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-ink-700 dark:text-linen-300'
                  }`}
                >
                  <span className="flex items-center space-x-1.5">
                    <Zap className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
                    <span>Prefer On-Device (Hybrid)</span>
                  </span>
                  {selectedMode === 'prefer_on_device' && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => onModeChange('only_on_device')}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between border ${
                    selectedMode === 'only_on_device'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-semibold'
                      : 'border-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-ink-700 dark:text-linen-300'
                  }`}
                >
                  <span className="flex items-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Strict Local (No Cloud)</span>
                  </span>
                  {selectedMode === 'only_on_device' && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => onModeChange('only_in_cloud')}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between border ${
                    selectedMode === 'only_in_cloud'
                      ? 'bg-sky-500/15 border-sky-500/40 text-sky-800 dark:text-sky-300 font-semibold'
                      : 'border-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.05] text-ink-700 dark:text-linen-300'
                  }`}
                >
                  <span className="flex items-center space-x-1.5">
                    <Cloud className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Cloud Direct (Gemini Flash)</span>
                  </span>
                  {selectedMode === 'only_in_cloud' && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* 2. Device Capabilities Inspector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-serif font-bold uppercase tracking-wider text-ink-500 dark:text-linen-400">
                  Local Environment Probe
                </label>
                <button
                  onClick={refreshCapabilities}
                  disabled={isChecking}
                  className="text-[10px] text-brass-700 dark:text-brass-400 hover:underline flex items-center space-x-0.5"
                >
                  <RotateCw className={`w-2.5 h-2.5 ${isChecking ? 'animate-spin' : ''}`} />
                  <span>Re-test</span>
                </button>
              </div>

              <div className="p-2.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.06] text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-ink-500 dark:text-linen-400">Chrome Prompt API:</span>
                  <span className="font-mono font-bold">
                    {capabilities?.hasPromptAPI ? (
                      <span className="text-emerald-600 dark:text-emerald-400">Available</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">Not Detected</span>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-ink-500 dark:text-linen-400">Local Model Target:</span>
                  <span className="font-mono text-ink-800 dark:text-linen-200">Gemini Nano</span>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-ink-500 dark:text-linen-400">Cloud Model Target:</span>
                  <span className="font-mono text-ink-800 dark:text-linen-200">Gemini 2.5 Flash</span>
                </div>

                <p className="text-[10px] text-ink-500 dark:text-linen-400 pt-1 border-t border-black/[0.04] dark:border-white/[0.06]">
                  {capabilities?.statusMessage || 'Probing device capabilities...'}
                </p>
              </div>
            </div>

            {/* 3. Cloud Privacy & Consent Controls */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-serif font-bold uppercase tracking-wider text-ink-500 dark:text-linen-400">
                Privacy & Cloud Consent
              </label>

              <div className="p-2.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.06] text-xs space-y-2">
                <label className="flex items-start space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cloudConsent}
                    onChange={e => onConsentChange(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-stone-300 text-brass-600 focus:ring-brass-500 cursor-pointer"
                  />
                  <span className="text-[11px] text-ink-700 dark:text-linen-300 leading-tight">
                    Consent to send complex legal text to Firebase Cloud AI when on-device model requires fallback.
                  </span>
                </label>

                <div className="flex items-center space-x-1.5 text-[10px] text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>On-device intake & entity redaction always active by default.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
