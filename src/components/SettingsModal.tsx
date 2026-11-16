'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  User,
  RotateCcw,
  Database,
} from 'lucide-react';
import { getAppSettings, saveAppSettings, getApiKeysInfo, ApiKeySources } from '@/lib/storage';
import { AppSettings } from '@/types';
import { useAuth } from '@/lib/authContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export default function SettingsModal({ isOpen, onClose, onSaved }: SettingsModalProps) {
  const { user, updateProfile } = useAuth();
  const [settings, setSettings] = useState<AppSettings>({
    gnaniApiKey: '',
    gnaniSttUrl: 'https://api.vachana.ai/stt/v3',
    gnaniTtsUrl: 'https://api.vachana.ai/api/v1/tts/inference',
    geminiApiKey: '',
    openaiApiKey: '',
    supabaseUrl: '',
    supabaseAnonKey: '',
    advocateName: user?.fullName || 'Rahul Sharma',
    lawFirmName: user?.lawFirm || '',
    advocateBarCouncilNo: user?.barCouncilNo || '',
  });

  const [keyInfo, setKeyInfo] = useState<ApiKeySources>({
    hasEnvGnani: false,
    hasUserGnani: false,
    effectiveGnaniKey: '',
    activeGnaniSource: 'none',
    hasEnvGemini: false,
    hasUserGemini: false,
    effectiveGeminiKey: '',
    activeGeminiSource: 'none',
    hasEnvGroq: false,
    hasUserGroq: false,
    effectiveGroqKey: '',
    activeGroqSource: 'none',
    hasEnvSupabase: false,
    isFreeOfflineMode: true,
  });

  const [showAdvancedEndpoints, setShowAdvancedEndpoints] = useState(false);
  const [testingGnani, setTestingGnani] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string; source?: string } | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getAppSettings();
      const keys = getApiKeysInfo();
      setKeyInfo(keys);
      setSettings({
        ...current,
        advocateName: user?.fullName || current.advocateName || 'Rahul Sharma',
      });
      setTestResult(null);
      setSavedSuccess(false);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleTestGnani = async () => {
    setTestingGnani(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/settings/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gnaniApiKey: settings.gnaniApiKey }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Network test failed' });
    } finally {
      setTestingGnani(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    saveAppSettings(settings);

    // Sync with auth user profile
    if (user) {
      await updateProfile({
        fullName: settings.advocateName,
      });
    }

    setSavedSuccess(true);
    if (onSaved) onSaved();
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0f1115] border border-stone-200 dark:border-stone-800 w-full max-w-xl rounded-2xl shadow-2xl text-stone-900 dark:text-stone-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/60">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/15 border border-amber-500/30 rounded-lg text-amber-700 dark:text-amber-400">
              <Key className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">Profile & Voice Settings</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Manage your name and optional custom Gnani AI credentials
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: User Profile */}
          <div className="space-y-3 bg-stone-50/70 dark:bg-stone-900/40 p-4 rounded-xl border border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h3 className="text-xs font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider">
                  Your Profile
                </h3>
              </div>
              {user && (
                <span className="text-[11px] text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  {user.email}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={settings.advocateName}
                onChange={e => setSettings({ ...settings, advocateName: e.target.value })}
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              />
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                Used to personalize your legal action plans, lawyer prep notes, and case records.
              </p>
            </div>
          </div>

          {/* Section 2: Gnani AI Credentials */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="text-xs font-semibold text-stone-800 dark:text-stone-200 uppercase tracking-wider">
                  Gnani AI Speech Engine (Prisma STT + Timbre TTS)
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                {settings.gnaniApiKey?.trim() ? (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
                    Personal Key Active
                  </span>
                ) : keyInfo.hasEnvGnani ? (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                    System Key Active
                  </span>
                ) : (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700">
                    No Key Configured
                  </span>
                )}
                <a
                  href="https://www.gnani.ai"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-amber-700 dark:text-amber-400 hover:underline flex items-center space-x-1"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  Custom Gnani API Key (<code className="text-amber-700 dark:text-amber-400 font-mono">X-API-Key-ID</code>)
                </label>
                {settings.gnaniApiKey && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, gnaniApiKey: '' })}
                    className="text-[11px] text-stone-500 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 flex items-center space-x-1"
                    title="Remove personal key and revert to built-in system key"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Revert to Built-in Key</span>
                  </button>
                )}
              </div>
              <input
                type="password"
                value={settings.gnaniApiKey}
                onChange={e => setSettings({ ...settings, gnaniApiKey: e.target.value })}
                placeholder={
                  keyInfo.hasEnvGnani
                    ? 'Built-in key is active. Enter personal key here if quota limit is exhausted.'
                    : 'Enter your Gnani X-API-Key-ID from api.vachana.ai'
                }
                className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-amber-500 font-mono"
              />
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5 leading-relaxed">
                {keyInfo.hasEnvGnani ? (
                  <>
                    <strong className="text-emerald-700 dark:text-emerald-400">Default Built-in Key Active:</strong> Voice recognition and speech responses use the pre-configured system key. If the system limit or daily quota is ever exhausted, enter your personal key from <code className="font-mono text-stone-700 dark:text-stone-300">api.vachana.ai</code> here to keep using voice uninterrupted.
                  </>
                ) : (
                  <>Transcribes Indian voice notes in Marathi, Hindi & Hinglish via Prisma v3.0, and delivers spoken explanations via Timbre v3.0.</>
                )}
              </p>
            </div>

            {/* Test Connection Button */}
            <div className="flex items-center space-x-3 pt-1">
              <button
                type="button"
                onClick={handleTestGnani}
                disabled={testingGnani || (!settings.gnaniApiKey && !keyInfo.hasEnvGnani)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 disabled:opacity-50 text-stone-700 dark:text-stone-200 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 transition-colors"
              >
                {testingGnani ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Testing api.vachana.ai...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Test Gnani Connection ({settings.gnaniApiKey?.trim() ? 'Personal Key' : 'Built-in Key'})</span>
                  </>
                )}
              </button>

              {testResult && (
                <div
                  className={`flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-md ${
                    testResult.success
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                  <span className="truncate max-w-xs">{testResult.message}</span>
                </div>
              )}
            </div>

            {/* Section: Supabase Cloud Database */}
            <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Database className="w-4 h-4 text-amber-500" />
                  <h3 className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                    Supabase Cloud Database (Case Vault Cloud Sync)
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400">
                  {settings.supabaseUrl ? 'Configured' : 'Local Storage Mode'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    type="text"
                    value={settings.supabaseUrl}
                    onChange={e => setSettings({ ...settings, supabaseUrl: e.target.value })}
                    placeholder="https://xyz.supabase.co"
                    className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-700 dark:text-stone-300 mb-1">
                    Supabase Anon / Publishable Key
                  </label>
                  <input
                    type="password"
                    value={settings.supabaseAnonKey}
                    onChange={e => setSettings({ ...settings, supabaseAnonKey: e.target.value })}
                    placeholder="sb_publishable_... or anon key"
                    className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs font-mono text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                When configured, Case Vault matters, voice notes, and briefs synchronize seamlessly to your Supabase cloud database. If empty or before tables are initialized, matters are saved safely in your Local Vault.
              </p>
            </div>

            {/* Collapsible Endpoints */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowAdvancedEndpoints(!showAdvancedEndpoints)}
                className="text-[11px] text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 font-medium"
              >
                {showAdvancedEndpoints ? '− Hide Advanced API Endpoints' : '+ Show Advanced API Endpoints'}
              </button>

              {showAdvancedEndpoints && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mt-2.5 p-3 rounded-lg bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800">
                  <div>
                    <label className="block text-stone-600 dark:text-stone-400 mb-1">Prisma STT Endpoint</label>
                    <input
                      type="text"
                      value={settings.gnaniSttUrl}
                      onChange={e => setSettings({ ...settings, gnaniSttUrl: e.target.value })}
                      className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-1.5 text-stone-800 dark:text-stone-300 font-mono text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 dark:text-stone-400 mb-1">Timbre TTS Endpoint</label>
                    <input
                      type="text"
                      value={settings.gnaniTtsUrl}
                      onChange={e => setSettings({ ...settings, gnaniTtsUrl: e.target.value })}
                      className="w-full bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-1.5 text-stone-800 dark:text-stone-300 font-mono text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 rounded-lg transition-colors border border-stone-200 dark:border-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs sm:text-sm font-semibold text-stone-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-xs transition-all flex items-center space-x-2"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-stone-950" />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Settings</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
