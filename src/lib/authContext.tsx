'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '@/types';
import { getSupabase, isSupabaseConfigured } from './supabase';
import { getAppSettings, saveAppSettings } from './storage';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isSupabaseMode: boolean;
  signIn: (email: string, password?: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string, lawFirm: string, barCouncilNo: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  signInAsDemo: (name?: string, lawFirm?: string) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isSupabaseMode: false,
  signIn: async () => ({}),
  signUp: async () => ({}),
  signOut: async () => {},
  updateProfile: async () => {},
  signInAsDemo: () => {},
});

const AUTH_STORAGE_KEY = 'baatsebrief_auth_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isSupabaseMode = isSupabaseConfigured();

  useEffect(() => {
    async function initAuth() {
      const supabase = getSupabase();

      if (supabase && isSupabaseMode) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            // Fetch profile
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            const userProfile: UserProfile = {
              id: session.user.id,
              email: session.user.email || '',
              fullName: profile?.full_name || session.user.user_metadata?.full_name || 'Advocate',
              lawFirm: profile?.law_firm || session.user.user_metadata?.law_firm || 'Legal Chamber',
              barCouncilNo: profile?.bar_council_no || session.user.user_metadata?.bar_council_no || '',
              phone: profile?.phone,
            };
            setUser(userProfile);
            syncProfileWithSettings(userProfile);
          } else {
            // Check local fallback
            loadLocalUser();
          }

          const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session?.user) {
              const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

              const userProfile: UserProfile = {
                id: session.user.id,
                email: session.user.email || '',
                fullName: profile?.full_name || session.user.user_metadata?.full_name || 'Advocate',
                lawFirm: profile?.law_firm || session.user.user_metadata?.law_firm || 'Legal Chamber',
                barCouncilNo: profile?.bar_council_no || session.user.user_metadata?.bar_council_no || '',
                phone: profile?.phone,
              };
              setUser(userProfile);
              syncProfileWithSettings(userProfile);
            } else {
              setUser(null);
            }
          });

          return () => {
            authListener.subscription.unsubscribe();
          };
        } catch (err) {
          console.warn('Supabase auth init failed, fallback to local:', err);
          loadLocalUser();
        }
      } else {
        loadLocalUser();
      }
      setLoading(false);
    }

    initAuth();
  }, [isSupabaseMode]);

  function loadLocalUser() {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        syncProfileWithSettings(parsed);
      } else {
        // Read from app settings if already configured
        const settings = getAppSettings();
        if (settings.advocateName && settings.advocateName.trim() !== '') {
          const profile: UserProfile = {
            id: 'local-advocate-1',
            email: 'advocate@chamber.in',
            fullName: settings.advocateName,
            lawFirm: settings.lawFirmName || 'Chamber of Advocates',
            barCouncilNo: settings.advocateBarCouncilNo || '',
          };
          setUser(profile);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        }
      }
    } catch (e) {
      console.warn('Error reading local user:', e);
    }
  }

  function syncProfileWithSettings(profile: UserProfile) {
    saveAppSettings({
      advocateName: profile.fullName,
      lawFirmName: profile.lawFirm,
      advocateBarCouncilNo: profile.barCouncilNo,
    });
  }

  const signIn = async (email: string, password?: string) => {
    const supabase = getSupabase();
    if (supabase && isSupabaseMode && password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return {};
    }

    // Local / offline sign in
    const existing = typeof window !== 'undefined' ? localStorage.getItem(AUTH_STORAGE_KEY) : null;
    let profile: UserProfile;
    if (existing) {
      profile = { ...JSON.parse(existing), email };
    } else {
      const namePart = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
      const formatted = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      profile = {
        id: `user-${Date.now()}`,
        email,
        fullName: `Adv. ${formatted}`,
        lawFirm: `${formatted} & Partners Legal Chamber`,
        barCouncilNo: `BAR/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`,
      };
    }

    setUser(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
    }
    syncProfileWithSettings(profile);
    return {};
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    lawFirm: string,
    barCouncilNo: string
  ) => {
    const supabase = getSupabase();
    if (supabase && isSupabaseMode) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            law_firm: lawFirm,
            bar_council_no: barCouncilNo,
          },
        },
      });

      if (error) return { error: error.message };

      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          email,
          fullName,
          lawFirm,
          barCouncilNo,
        };
        setUser(profile);
        syncProfileWithSettings(profile);
      }
      return {};
    }

    // Local sign up
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      email,
      fullName: fullName.startsWith('Adv.') ? fullName : `Adv. ${fullName}`,
      lawFirm: lawFirm || 'Independent Legal Practice',
      barCouncilNo: barCouncilNo || `BAR/${new Date().getFullYear()}/001`,
    };

    setUser(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
    }
    syncProfileWithSettings(profile);
    return {};
  };

  const signOut = async () => {
    const supabase = getSupabase();
    if (supabase && isSupabaseMode) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };

    const supabase = getSupabase();
    if (supabase && isSupabaseMode) {
      await supabase
        .from('profiles')
        .update({
          full_name: updated.fullName,
          law_firm: updated.lawFirm,
          bar_council_no: updated.barCouncilNo,
          phone: updated.phone,
        })
        .eq('id', user.id);
    }

    setUser(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    }
    syncProfileWithSettings(updated);
  };

  const signInAsDemo = (name = 'Adv. Priya Deshmukh', lawFirm = 'Deshmukh Chambers, Bombay High Court') => {
    const profile: UserProfile = {
      id: 'demo-advocate-pune',
      email: 'priya.deshmukh@highcourtlaw.in',
      fullName: name,
      lawFirm,
      barCouncilNo: 'MAH/5821/2016',
      phone: '+91 98220 54321',
    };
    setUser(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
    }
    syncProfileWithSettings(profile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseMode,
        signIn,
        signUp,
        signOut,
        updateProfile,
        signInAsDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

