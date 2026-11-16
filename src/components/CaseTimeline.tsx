'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Tag,
  ShieldAlert,
  Coins,
  FileText,
  Gavel,
  X,
} from 'lucide-react';
import { TimelineEvent } from '@/types';
import { addTimelineEvent } from '@/lib/storage';

interface CaseTimelineProps {
  caseId: string;
  events: TimelineEvent[];
  onEventAdded?: (newEvent: TimelineEvent) => void;
}

export default function CaseTimeline({ caseId, events, onEventAdded }: CaseTimelineProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [newEvent, setNewEvent] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '12:00',
    title: '',
    description: '',
    category: 'agreement' as TimelineEvent['category'],
    isDisputed: false,
    verifiedByDocument: '',
  });

  const getCategoryIcon = (category: TimelineEvent['category']) => {
    switch (category) {
      case 'agreement':
        return <FileCheck className="w-4 h-4 text-emerald-600" />;
      case 'payment':
        return <Coins className="w-4 h-4 text-blue-600" />;
      case 'default':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'notice':
        return <FileText className="w-4 h-4 text-indigo-600" />;
      case 'police':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'threat':
      case 'dispute':
        return <ShieldAlert className="w-4 h-4 text-red-600" />;
      case 'hearing':
        return <Gavel className="w-4 h-4 text-purple-600" />;
      default:
        return <Calendar className="w-4 h-4 text-slate-600" />;
    }
  };

  const getCategoryBadgeClass = (category: TimelineEvent['category']) => {
    switch (category) {
      case 'agreement':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
      case 'payment':
        return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
      case 'default':
        return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
      case 'notice':
        return 'bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700';
      case 'police':
      case 'threat':
      case 'dispute':
        return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
      case 'hearing':
        return 'bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700';
      default:
        return 'bg-stone-50 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700';
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) return;

    const created = await addTimelineEvent({
      caseId,
      date: newEvent.date,
      time: newEvent.time,
      title: newEvent.title,
      description: newEvent.description,
      category: newEvent.category,
      isDisputed: newEvent.isDisputed,
      verifiedByDocument: newEvent.verifiedByDocument || undefined,
    });

    if (onEventAdded) onEventAdded(created);
    setShowAddModal(false);
    setNewEvent({
      date: new Date().toISOString().slice(0, 10),
      time: '12:00',
      title: '',
      description: '',
      category: 'agreement',
      isDisputed: false,
      verifiedByDocument: '',
    });
  };

  const filteredEvents = events.filter(e => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'disputed') return e.isDisputed;
    return e.category === filterCategory;
  });

  return (
    <div className="bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Chronological Case Timeline</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Automatically organized from client voice recordings and corroborating documents
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Filter dropdown */}
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="text-xs bg-white dark:bg-zinc-850 border border-stone-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-stone-700 dark:text-stone-200 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Events ({events.length})</option>
            <option value="disputed">Disputed Events Only</option>
            <option value="agreement">Agreements</option>
            <option value="payment">Payments</option>
            <option value="default">Defaults & Bounces</option>
            <option value="notice">Legal Notices</option>
            <option value="police">Police / Complaints</option>
          </select>

          {/* Add custom event */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 px-3 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Timeline Stream */}
      <div className="p-5 sm:p-6">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-8 text-stone-400 dark:text-stone-500">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium">No timeline events match the selected criteria</p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800">
            {filteredEvents.map((event, idx) => (
              <div key={event.id || idx} className="relative group">
                {/* Node icon dot */}
                <div className="absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full bg-white dark:bg-stone-850 border-2 border-stone-300 dark:border-stone-700 flex items-center justify-center shadow-xs group-hover:border-amber-500 transition-colors">
                  {getCategoryIcon(event.category)}
                </div>

                <div className="bg-stone-50/70 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 hover:bg-white dark:hover:bg-stone-800/80 rounded-xl p-4 transition-all shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100 bg-white dark:bg-stone-800 px-2 py-0.5 rounded border border-stone-200 dark:border-stone-700">
                        {event.date} {event.time ? `• ${event.time}` : ''}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getCategoryBadgeClass(
                          event.category
                        )}`}
                      >
                        {event.category}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {event.isDisputed ? (
                        <span className="text-[10px] font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 px-2 py-0.5 rounded-full flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          <span>Disputed Fact</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 px-2 py-0.5 rounded-full flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Admitted Fact</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-1">{event.title}</h4>
                  <p className="text-xs text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">{event.description}</p>

                  {/* Footnotes / citations */}
                  {(event.sourceRecordingTitle || event.verifiedByDocument) && (
                    <div className="mt-3 pt-2.5 border-t border-stone-200/80 dark:border-stone-800 flex flex-wrap items-center gap-3 text-[11px] text-stone-500 dark:text-stone-400">
                      {event.sourceRecordingTitle && (
                        <span className="flex items-center space-x-1">
                          <Tag className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>Audio Source: {event.sourceRecordingTitle}</span>
                        </span>
                      )}
                      {event.verifiedByDocument && (
                        <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <FileCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Corroborated by: {event.verifiedByDocument}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Custom Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-stone-900 dark:bg-stone-950 border border-stone-800 w-full max-w-lg rounded-2xl p-6 text-stone-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Add Timeline Event</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Time</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g. Legal Notice Dispatched via Speed Post"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={newEvent.category}
                    onChange={e => setNewEvent({ ...newEvent, category: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="agreement">Agreement / Deal</option>
                    <option value="payment">Payment / Cheque</option>
                    <option value="default">Default / Dishonour</option>
                    <option value="notice">Legal Demand Notice</option>
                    <option value="threat">Threat / Intimidation</option>
                    <option value="police">Police Complaint</option>
                    <option value="hearing">Court Hearing</option>
                    <option value="other">Other Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Dispute Status</label>
                  <select
                    value={newEvent.isDisputed ? 'disputed' : 'admitted'}
                    onChange={e => setNewEvent({ ...newEvent, isDisputed: e.target.value === 'disputed' })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="admitted">Admitted Fact</option>
                    <option value="disputed">Disputed by Opposite Party</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description / Details</label>
                <textarea
                  rows={2}
                  value={newEvent.description}
                  onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                  placeholder="Explain what transpired, who was present, and what was said or agreed..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Verifying Document (Optional)</label>
                <input
                  type="text"
                  value={newEvent.verifiedByDocument}
                  onChange={e => setNewEvent({ ...newEvent, verifiedByDocument: e.target.value })}
                  placeholder="e.g. Speed Post Barcode Receipt / Bank Return Memo / 7-12 Extract"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
