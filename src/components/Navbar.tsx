'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Mic,
  Settings,
  LogIn,
  LogOut,
  BookOpen,
  Briefcase,
  Layers,
  Sun,
  Moon,
  Languages,
  ChevronDown,
  Check,
  Radio,
} from 'lucide-react';
import { getAppSettings } from '@/lib/storage';
import { useAuth } from '@/lib/authContext';
import { useTheme } from '@/lib/themeContext';
import { useLanguage } from '@/lib/languageContext';
import SettingsModal from './SettingsModal';
import NewCaseModal from './NewCaseModal';
import AuthModal from './AuthModal';

interface NavbarProps {
  onCaseCreated?: () => void;
  activeSection?: 'voice' | 'notice' | 'lawyer_prep' | 'chamber';
  onSectionChange?: (section: 'voice' | 'notice' | 'lawyer_prep' | 'chamber') => void;
}

export default function Navbar({
  onCaseCreated,
  activeSection: propActiveSection,
  onSectionChange,
}: NavbarProps) {
  const pathname = usePathname() || '/';
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { selectedLanguage, languageMeta, supportedLanguages, setLanguage } = useLanguage();

  const [mounted, setMounted] = useState(false);
  const [hasGnaniKey, setHasGnaniKey] = useState(false);
  const [profileName, setProfileName] = useState('My Profile');

  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const [showSettings, setShowSettings] = useState(false);
  const [showNewCase, setShowNewCase] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    setMounted(true);
    const settings = getAppSettings();
    setHasGnaniKey(Boolean(settings.gnaniApiKey));
    setProfileName(user?.fullName || settings.advocateName || 'User Account');
  }, [showSettings, user]);

  // Click outside to close language dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setShowLangDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Determine current active route
  const getActiveTab = (): 'voice' | 'notice' | 'lawyer_prep' | 'chamber' => {
    if (propActiveSection && onSectionChange) {
      return propActiveSection;
    }
    if (pathname.startsWith('/notices')) return 'notice';
    if (pathname.startsWith('/lawyer-prep')) return 'lawyer_prep';
    if (pathname.startsWith('/cases')) return 'chamber';
    return 'voice';
  };

  const activeTab = getActiveTab();

  const displayName = user?.fullName || profileName;
  const initials =
    displayName
      .replace(/^Adv\.?\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0]?.toUpperCase())
      .join('') || 'NP';

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-linen-50/85 dark:bg-obsidian-950/85 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* 1. Left: Brand Mark & Title */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-brass-500/10 text-brass-600 dark:text-brass-300 border border-brass-500/25 flex items-center justify-center font-bold shadow-subtle transition-transform group-hover:scale-105">
                <Mic className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-serif-legal font-bold text-lg tracking-tight text-ink-950 dark:text-ink-50">
                  Nyaya<span className="text-brass-600 dark:text-brass-400 font-serif italic">Path</span>
                </span>
                <span className="text-[10px] bg-brass-500/10 text-brass-700 dark:text-brass-300 border border-brass-500/20 px-1.5 py-0.5 rounded font-mono font-medium tracking-wide">
                  न्यायपथ
                </span>
                <span className="hidden sm:inline-flex items-center space-x-1 text-[9px] bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-mono font-bold tracking-tight">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Hybrid AI</span>
                </span>
              </div>
            </Link>
          </div>

          {/* 2. Center: Segmented Navigation Dock (Architectural, Low-Slop) */}
          <nav className="hidden lg:flex items-center bg-black/[0.03] dark:bg-white/[0.03] p-1 rounded-xl border border-black/[0.06] dark:border-white/[0.07] text-xs font-medium">
            <Link
              href="/"
              onClick={() => onSectionChange?.('voice')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                activeTab === 'voice'
                  ? 'bg-white dark:bg-obsidian-800 text-ink-950 dark:text-white shadow-subtle border border-black/[0.05] dark:border-white/[0.08] font-semibold'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Voice Planner</span>
            </Link>

            <Link
              href="/notices"
              onClick={() => onSectionChange?.('notice')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                activeTab === 'notice'
                  ? 'bg-white dark:bg-obsidian-800 text-ink-950 dark:text-white shadow-subtle border border-black/[0.05] dark:border-white/[0.08] font-semibold'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Notice Explainer</span>
            </Link>

            <Link
              href="/lawyer-prep"
              onClick={() => onSectionChange?.('lawyer_prep')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                activeTab === 'lawyer_prep'
                  ? 'bg-white dark:bg-obsidian-800 text-ink-950 dark:text-white shadow-subtle border border-black/[0.05] dark:border-white/[0.08] font-semibold'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Lawyer Prep</span>
            </Link>

            <Link
              href="/cases"
              onClick={() => onSectionChange?.('chamber')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all ${
                activeTab === 'chamber'
                  ? 'bg-white dark:bg-obsidian-800 text-ink-950 dark:text-white shadow-subtle border border-black/[0.05] dark:border-white/[0.08] font-semibold'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400" />
              <span>Case Vault</span>
            </Link>
          </nav>

          {/* 3. Right: Unified Tool Islands */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            
            {/* Global Language Selector Pill */}
            <div className="relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setShowLangDropdown(prev => !prev)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-800 dark:text-ink-200 text-xs font-medium transition-all shadow-subtle hover:border-brass-500/40"
                title="Change Platform Language (12 Indian Regional Languages)"
                aria-label="Select language"
              >
                <Languages className="w-3.5 h-3.5 text-brass-600 dark:text-brass-400 shrink-0" />
                <span className="font-semibold text-ink-950 dark:text-white max-w-[85px] sm:max-w-[110px] truncate">
                  {mounted ? languageMeta.nativeName : 'हिन्दी'}
                </span>
                <ChevronDown className="w-3 h-3 text-ink-400 dark:text-ink-500 shrink-0" />
              </button>

              {/* Language Dropdown Menu */}
              {showLangDropdown && (
                <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto bg-white dark:bg-obsidian-900 border border-black/[0.08] dark:border-white/[0.1] rounded-2xl shadow-lifted z-50 p-2 space-y-2 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-2 py-1 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between text-[11px] text-ink-500 dark:text-ink-400">
                    <span className="font-semibold uppercase tracking-wider">Language / भाषा</span>
                    <span className="font-mono text-[10px] text-brass-600 dark:text-brass-300">12 Indic Regions</span>
                  </div>

                  {/* Most Used Section */}
                  <div>
                    <span className="px-2 text-[10px] font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wider block mb-1">
                      Popular / प्रमुख
                    </span>
                    <div className="space-y-0.5">
                      {supportedLanguages
                        .filter(l => l.category === 'most_used')
                        .map(lang => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              setLanguage(lang.code);
                              setShowLangDropdown(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors ${
                              selectedLanguage === lang.code
                                ? 'bg-brass-500/10 text-brass-700 dark:text-brass-300 font-bold border border-brass-500/20'
                                : 'text-ink-800 dark:text-ink-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-semibold">{lang.nativeName}</span>
                              <span className="text-[10px] text-ink-500 dark:text-ink-400">
                                {lang.name} • {lang.region}
                              </span>
                            </div>
                            {selectedLanguage === lang.code && (
                              <Check className="w-4 h-4 text-brass-600 dark:text-brass-400 shrink-0" />
                            )}
                          </button>
                        ))}
                    </div>
                  </div>

                  {/* Regional Languages Section */}
                  <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.07]">
                    <span className="px-2 text-[10px] font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wider block mb-1">
                      Regional Languages / प्रादेशिक भाषाएं
                    </span>
                    <div className="space-y-0.5">
                      {supportedLanguages
                        .filter(l => l.category === 'regional')
                        .map(lang => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => {
                              setLanguage(lang.code);
                              setShowLangDropdown(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors ${
                              selectedLanguage === lang.code
                                ? 'bg-brass-500/10 text-brass-700 dark:text-brass-300 font-bold border border-brass-500/20'
                                : 'text-ink-800 dark:text-ink-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-semibold">{lang.nativeName}</span>
                              <span className="text-[10px] text-ink-500 dark:text-ink-400">
                                {lang.name} • {lang.region}
                              </span>
                            </div>
                            {selectedLanguage === lang.code && (
                              <Check className="w-4 h-4 text-brass-600 dark:text-brass-400 shrink-0" />
                            )}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Engine Status Micro-Chip */}
            <button
              onClick={() => setShowSettings(true)}
              className="hidden sm:flex items-center space-x-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-700 dark:text-ink-300 transition-colors shadow-subtle"
              title="Gnani AI Speech Engine Active • Click to configure"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[11px] font-medium font-mono">Gnani AI</span>
            </button>

            {/* Theme Toggle (Dark / Light) */}
            <button
              onClick={toggleTheme}
              className="p-2 text-ink-600 dark:text-ink-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] rounded-lg transition-colors border border-black/[0.06] dark:border-white/[0.07]"
              title={mounted && theme === 'dark' ? 'Switch to Editorial Linen Light Mode' : 'Switch to Luxury Obsidian Dark Mode'}
              aria-label="Toggle color theme"
            >
              {mounted && theme === 'dark' ? (
                <Sun className="w-4 h-4 text-brass-300" />
              ) : (
                <Moon className="w-4 h-4 text-ink-700 dark:text-ink-300" />
              )}
            </button>

            {/* Settings Button */}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-ink-600 dark:text-ink-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] rounded-lg transition-colors border border-black/[0.06] dark:border-white/[0.07]"
              title="Settings & Chamber API"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* User Profile / Login */}
            {mounted && user ? (
              <div className="flex items-center space-x-1.5 pl-1.5 border-l border-black/[0.06] dark:border-white/[0.07]">
                <button
                  onClick={() => setShowSettings(true)}
                  className="flex items-center space-x-2 text-left group"
                  title="Click to view profile & settings"
                >
                  <div className="w-8 h-8 rounded-lg bg-brass-500/10 text-brass-700 dark:text-brass-300 flex items-center justify-center font-bold text-xs border border-brass-500/25 group-hover:border-brass-500 transition-colors">
                    {initials}
                  </div>
                  <div className="hidden xl:block text-left text-xs max-w-[110px]">
                    <p className="font-semibold text-ink-950 dark:text-white leading-tight truncate">
                      {displayName}
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => signOut()}
                  className="p-1.5 text-ink-500 hover:text-rose-600 dark:text-ink-400 dark:hover:text-rose-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] rounded-lg transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('signin');
                  setShowAuthModal(true);
                }}
                className="btn-gold flex items-center space-x-1 text-xs px-3.5 py-1.5 rounded-lg shadow-subtle"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* New Case Modal */}
      {showNewCase && (
        <NewCaseModal
          isOpen={showNewCase}
          onClose={() => setShowNewCase(false)}
          onCreated={() => {
            setShowNewCase(false);
            onCaseCreated?.();
          }}
        />
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          initialMode={authMode}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </>
  );
}
