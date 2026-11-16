'use client';

import React, { useState, useEffect } from 'react';
import { X, Briefcase, Plus, FileText, Sparkles, Building, Landmark, Phone, Languages } from 'lucide-react';
import { createCase } from '@/lib/storage';
import { CaseType, LanguageCode } from '@/types';
import { GNANI_SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useAuth } from '@/lib/authContext';
import { useRouter } from 'next/navigation';

interface NewCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function NewCaseModal({ isOpen, onClose, onCreated }: NewCaseModalProps) {
  const router = useRouter();
  const { user } = useAuth();
  const advocateDisplayName = user?.fullName || 'Advocate on Record';

  const [formData, setFormData] = useState({
    title: '',
    caseNumber: `CS/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`,
    clientName: '',
    clientPhone: '',
    clientLanguage: 'indic-auto' as LanguageCode,
    caseType: 'property_dispute' as CaseType,
    courtJurisdiction: 'Civil Judge Senior Division, Pune',
    advocateName: advocateDisplayName,
    status: 'active' as const,
    filingDeadline: '',
    summary: '',
  });

  useEffect(() => {
    if (user?.fullName) {
      setFormData(prev => ({ ...prev, advocateName: user.fullName }));
    }
  }, [user]);

  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.clientName) return;

    setLoading(true);
    try {
      const newCase = await createCase({
        ...formData,
        userId: user?.id,
        advocateName: formData.advocateName || advocateDisplayName,
      });
      if (onCreated) onCreated();
      onClose();
      router.push(`/cases/${newCase.id}`);
    } catch (err) {
      console.error('Failed to create case:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyTemplate = (type: 'pune' | 'delhi' | 'mumbai') => {
    if (type === 'pune') {
      setFormData({
        title: 'Bapurao Patil vs Sahakar Builders (Land Gat 142 Injunction)',
        caseNumber: `RCS/${new Date().getFullYear()}/${Math.floor(500 + Math.random() * 400)}`,
        clientName: 'Ramesh Bapurao Patil',
        clientPhone: '+91 98220 14890',
        clientLanguage: 'mr-IN',
        caseType: 'property_dispute',
        courtJurisdiction: 'Civil Judge Senior Division (CJSD), Pune',
        advocateName: advocateDisplayName,
        status: 'active',
        filingDeadline: '2024-11-25',
        summary: 'Ancestral agricultural land Gat 142/2 dispute. Unlawful trespass and default in paying ₹45L balance consideration.',
      });
    } else if (type === 'delhi') {
      setFormData({
        title: 'Apex Logistics vs Skyline Infra (Sec 138 NI Act Cheque Dishonour)',
        caseNumber: `CC/NI/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 900)}`,
        clientName: 'Vikram Malhotra',
        clientPhone: '+91 98110 32145',
        clientLanguage: 'hi-IN',
        caseType: 'cheque_bounce',
        courtJurisdiction: 'Special Metropolitan Magistrate (NI Act), Saket Courts, New Delhi',
        advocateName: advocateDisplayName,
        status: 'active',
        filingDeadline: '2024-11-15',
        summary: 'Cheque of ₹25,00,000 returned with memo Funds Insufficient. Statutory notice served, 15 days elapsed.',
      });
    } else {
      setFormData({
        title: 'BrandCraft Digital vs NeoVenture Retail (Service Dues Recovery)',
        caseNumber: `COMM/${new Date().getFullYear()}/${Math.floor(200 + Math.random() * 200)}`,
        clientName: 'Ananya Roy',
        clientPhone: '+91 99201 88412',
        clientLanguage: 'en-IN',
        caseType: 'commercial',
        courtJurisdiction: 'Commercial Court, City Civil Court, Mumbai',
        advocateName: advocateDisplayName,
        status: 'active',
        filingDeadline: '2024-12-05',
        summary: 'Unpaid digital marketing invoices of ₹18.75L with recorded WhatsApp voice admission by defendant CEO.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white dark:bg-obsidian-900 border border-black/[0.08] dark:border-white/[0.08] w-full max-w-2xl rounded-2xl shadow-lifted text-ink-900 dark:text-linen-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.08] dark:border-white/[0.08] bg-linen-100/60 dark:bg-obsidian-950">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-brass-500/15 border border-brass-500/30 rounded-lg text-brass-700 dark:text-brass-400">
              <Briefcase className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-ink-900 dark:text-linen-100">Register Case Matter</h2>
              <p className="text-xs text-ink-500 dark:text-linen-400">
                Advocate in charge: <span className="text-brass-700 dark:text-brass-400 font-semibold">{advocateDisplayName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-400 dark:text-linen-400 hover:text-ink-900 dark:hover:text-linen-100 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Preload Templates */}
        <div className="px-6 py-3 bg-linen-50 dark:bg-obsidian-950/70 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-1.5 text-xs text-brass-700 dark:text-brass-400 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-brass-500" />
            <span className="font-semibold">Quick Template Load:</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleApplyTemplate('pune')}
              className="text-xs px-2.5 py-1 rounded bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-700 dark:text-linen-200 border border-black/[0.08] dark:border-white/[0.08] transition-colors"
            >
              Land Injunction (मराठी)
            </button>
            <button
              type="button"
              onClick={() => handleApplyTemplate('delhi')}
              className="text-xs px-2.5 py-1 rounded bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-700 dark:text-linen-200 border border-black/[0.08] dark:border-white/[0.08] transition-colors"
            >
              Sec 138 Cheque (हिंदी)
            </button>
            <button
              type="button"
              onClick={() => handleApplyTemplate('mumbai')}
              className="text-xs px-2.5 py-1 rounded bg-white dark:bg-obsidian-850 hover:bg-linen-100 dark:hover:bg-obsidian-800 text-ink-700 dark:text-linen-200 border border-black/[0.08] dark:border-white/[0.08] transition-colors"
            >
              Commercial Default (Hinglish)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[72vh] overflow-y-auto">
          {/* Case Title */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
              Case Caption / Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Ramesh Patil vs Sudhir Deshmukh (Land Possession & Injunction)"
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Case Number */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Case / Filing Ref. Number
              </label>
              <input
                type="text"
                value={formData.caseNumber}
                onChange={e => setFormData({ ...formData, caseNumber: e.target.value })}
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Case Type */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Legal Domain / Classification
              </label>
              <select
                value={formData.caseType}
                onChange={e => setFormData({ ...formData, caseType: e.target.value as CaseType })}
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-sm text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                <option value="property_dispute">Property / Land Title / Injunction</option>
                <option value="cheque_bounce">Section 138 NI Act (Cheque Dishonour)</option>
                <option value="commercial">Commercial Dues / Contract Breach</option>
                <option value="criminal">Criminal / FIR / Bail / BNS / IPC</option>
                <option value="family">Family / Matrimonial / Maintenance</option>
                <option value="consumer">Consumer Protection</option>
                <option value="other">Other Civil / Writ Petition</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Client Name */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={formData.clientName}
                onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="e.g. Ramesh Bapurao Patil"
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Client Phone (WhatsApp) */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Client WhatsApp / Phone
              </label>
              <input
                type="tel"
                value={formData.clientPhone}
                onChange={e => setFormData({ ...formData, clientPhone: e.target.value })}
                placeholder="+91 98220 12345"
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Client Preferred Language */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Client Voice Language
              </label>
              <select
                value={formData.clientLanguage}
                onChange={e => setFormData({ ...formData, clientLanguage: e.target.value as LanguageCode })}
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {GNANI_SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Court Jurisdiction */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Court / Tribunal Jurisdiction
              </label>
              <input
                type="text"
                value={formData.courtJurisdiction}
                onChange={e => setFormData({ ...formData, courtJurisdiction: e.target.value })}
                placeholder="e.g. Civil Judge Senior Division, Pune"
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Target Filing Deadline */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                Limitation / Target Filing Deadline
              </label>
              <input
                type="date"
                value={formData.filingDeadline}
                onChange={e => setFormData({ ...formData, filingDeadline: e.target.value })}
                className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Advocate in charge */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
              Advocate on Record / Counsel
            </label>
            <input
              type="text"
              value={formData.advocateName}
              onChange={e => setFormData({ ...formData, advocateName: e.target.value })}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Initial Matter Summary */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
              Initial Notes / Overview (Optional)
            </label>
            <textarea
              rows={3}
              value={formData.summary}
              onChange={e => setFormData({ ...formData, summary: e.target.value })}
              placeholder="Brief context regarding client's situation, disputed property/amount, or key emergency..."
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-lg px-3.5 py-2 text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-ink-700 dark:text-linen-300 hover:text-ink-900 dark:hover:text-linen-100 bg-linen-100 hover:bg-linen-200 dark:bg-obsidian-850 dark:hover:bg-obsidian-800 rounded-lg transition-colors border border-black/[0.06] dark:border-white/[0.08]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-bold btn-gold rounded-lg shadow-subtle flex items-center space-x-2 disabled:opacity-50"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{loading ? 'Registering...' : 'Create Case & Open Audio Hub'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
