'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { LanguageCode } from '@/types';
import { GNANI_SUPPORTED_LANGUAGES, getLanguageMeta, LanguageMeta } from './languages';

interface LanguageContextType {
  selectedLanguage: LanguageCode;
  languageMeta: LanguageMeta;
  supportedLanguages: LanguageMeta[];
  setLanguage: (lang: LanguageCode) => void;
  mounted: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  selectedLanguage: 'hi-IN',
  languageMeta: getLanguageMeta('hi-IN'),
  supportedLanguages: GNANI_SUPPORTED_LANGUAGES,
  setLanguage: () => {},
  mounted: false,
});

const LANGUAGE_STORAGE_KEY = 'nyayapath_language_preference';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [selectedLanguage, setSelectedLanguageState] = useState<LanguageCode>('hi-IN');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
      if (stored && GNANI_SUPPORTED_LANGUAGES.some(l => l.code === stored)) {
        setSelectedLanguageState(stored);
      }
    } catch {
      // Storage access blocked or unavailable
    }
    setMounted(true);
  }, []);

  const setLanguage = (newLang: LanguageCode) => {
    setSelectedLanguageState(newLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch {
      // Storage access blocked
    }
  };

  const languageMeta = useMemo(() => {
    return getLanguageMeta(selectedLanguage);
  }, [selectedLanguage]);

  return (
    <LanguageContext.Provider
      value={{
        selectedLanguage,
        languageMeta,
        supportedLanguages: GNANI_SUPPORTED_LANGUAGES,
        setLanguage,
        mounted,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

