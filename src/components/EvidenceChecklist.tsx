'use client';

import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  Paperclip,
  ExternalLink,
  Tag,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EvidenceItem } from '@/types';
import { updateEvidenceStatus, saveEvidenceItems } from '@/lib/storage';

interface EvidenceChecklistProps {
  caseId: string;
  items: EvidenceItem[];
  onItemsUpdated?: (updatedItems: EvidenceItem[]) => void;
}

export default function EvidenceChecklist({
  caseId,
  items,
  onItemsUpdated,
}: EvidenceChecklistProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'mandatory' as EvidenceItem['category'],
    importance: 'high' as EvidenceItem['importance'],
    status: 'pending' as EvidenceItem['status'],
    legalRelevance: '',
    suggestedSource: '',
  });

  const handleStatusChange = async (itemId: string, status: EvidenceItem['status']) => {
    await updateEvidenceStatus(caseId, itemId, status);
    const updated = items.map(i => (i.id === itemId ? { ...i, status } : i));
    if (onItemsUpdated) onItemsUpdated(updated);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title) return;

    const created: EvidenceItem = {
      id: `ev-${Date.now()}`,
      caseId,
      title: newItem.title,
      category: newItem.category,
      importance: newItem.importance,
      status: newItem.status,
      legalRelevance: newItem.legalRelevance || 'Required for court pleadings and substantiating claims.',
      suggestedSource: newItem.suggestedSource || 'Client / Relevant Office',
    };

    const updated = [...items, created];
    await saveEvidenceItems(caseId, updated);
    if (onItemsUpdated) onItemsUpdated(updated);
    setShowAddModal(false);
    setNewItem({
      title: '',
      category: 'mandatory',
      importance: 'high',
      status: 'pending',
      legalRelevance: '',
      suggestedSource: '',
    });
  };

  const collectedCount = items.filter(i => i.status === 'collected').length;
  const criticalMissingCount = items.filter(i => i.status === 'missing_critical').length;
  const pendingCount = items.filter(i => i.status === 'pending').length;

  const filteredItems = items.filter(i => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'missing_critical') return i.status === 'missing_critical';
    if (filterCategory === 'collected') return i.status === 'collected';
    if (filterCategory === 'pending') return i.status === 'pending';
    return i.category === filterCategory;
  });

  return (
    <div className="bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-2">
            <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Statutory Evidence & Document Checklist</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Key documents, electronic records & certificates needed for court filing
          </p>
        </div>

        {/* Status Counters & Add Action */}
        <div className="flex items-center space-x-2">
          <span className="text-xs bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60">
            {collectedCount} Collected
          </span>
          {criticalMissingCount > 0 && (
            <span className="text-xs bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-bold px-2.5 py-1 rounded-full border border-rose-200 dark:border-rose-800/60">
              {criticalMissingCount} Critical Missing
            </span>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 px-3 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-5 py-2.5 bg-stone-50 dark:bg-zinc-900/60 border-b border-stone-200 dark:border-zinc-800 flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filterCategory === 'all'
              ? 'bg-stone-900 text-white dark:bg-zinc-800 dark:text-white dark:border dark:border-zinc-700'
              : 'bg-white dark:bg-zinc-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-700'
          }`}
        >
          All Items ({items.length})
        </button>
        <button
          onClick={() => setFilterCategory('missing_critical')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filterCategory === 'missing_critical'
              ? 'bg-rose-600 text-white'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-100'
          }`}
        >
          Critical Missing ({criticalMissingCount})
        </button>
        <button
          onClick={() => setFilterCategory('pending')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filterCategory === 'pending'
              ? 'bg-amber-600 text-white'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 hover:bg-amber-100'
          }`}
        >
          Pending ({pendingCount})
        </button>
        <button
          onClick={() => setFilterCategory('collected')}
          className={`px-3 py-1 rounded-full font-medium transition-colors ${
            filterCategory === 'collected'
              ? 'bg-emerald-600 text-white'
              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100'
          }`}
        >
          Collected ({collectedCount})
        </button>
      </div>

      {/* Checklist Items */}
      <div className="p-5 sm:p-6 space-y-3">
        {filteredItems.length === 0 ? (
          <p className="text-center text-xs text-stone-400 py-6">No evidence items match this filter.</p>
        ) : (
          filteredItems.map((item, idx) => {
            const isCollected = item.status === 'collected';
            const isCriticalMissing = item.status === 'missing_critical';

            return (
              <div
                key={item.id || idx}
                className={`p-4 rounded-xl border transition-all ${
                  isCollected
                    ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                    : isCriticalMissing
                    ? 'bg-rose-50/40 dark:bg-rose-950/25 border-rose-300 dark:border-rose-900/50 shadow-xs'
                    : 'bg-white dark:bg-stone-850/60 border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start space-x-3">
                    <button
                      onClick={() =>
                        handleStatusChange(
                          item.id,
                          isCollected ? 'pending' : isCriticalMissing ? 'collected' : 'collected'
                        )
                      }
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                        isCollected
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : isCriticalMissing
                          ? 'border-rose-400 text-rose-600 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100'
                          : 'border-stone-300 dark:border-stone-600 hover:border-stone-500'
                      }`}
                      title="Click to toggle status"
                    >
                      {isCollected && <CheckCircle2 className="w-4 h-4 fill-emerald-600 text-white" />}
                      {isCriticalMissing && <AlertCircle className="w-3.5 h-3.5 text-rose-600" />}
                    </button>

                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">{item.title}</h4>
                        <span className="text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 px-2 py-0.5 rounded uppercase font-mono">
                          {item.category}
                        </span>
                        {item.importance === 'critical' && (
                          <span className="text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 px-2 py-0.5 rounded-full uppercase border border-rose-200 dark:border-rose-900/50">
                            Mandatory
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
                        <strong className="text-stone-800 dark:text-stone-200">Legal Purpose: </strong>
                        {item.legalRelevance}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-stone-500 dark:text-stone-400">
                        <span className="flex items-center space-x-1">
                          <Tag className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          <span>Source: {item.suggestedSource}</span>
                        </span>
                        {item.documentUrl && (
                          <span className="text-amber-600 dark:text-amber-400 flex items-center space-x-1 hover:underline cursor-pointer">
                            <Paperclip className="w-3 h-3" />
                            <span>Attached Document</span>
                          </span>
                        )}
                        {item.notes && <span className="text-amber-800 dark:text-amber-300 font-medium">{item.notes}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <div>
                    <select
                      value={item.status}
                      onChange={e => handleStatusChange(item.id, e.target.value as any)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg border focus:outline-none ${
                        isCollected
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60'
                          : isCriticalMissing
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800/60'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800/60'
                      }`}
                    >
                      <option value="collected">Collected (Ready)</option>
                      <option value="pending">Pending from Client</option>
                      <option value="missing_critical">Critical Missing</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-stone-900 dark:bg-stone-950 border border-stone-800 w-full max-w-lg rounded-2xl p-6 text-stone-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>Add Evidence Item to Checklist</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={e => setNewItem({ ...newItem, title: e.target.value })}
                  placeholder="e.g. Registered Sale Deed / India Post Consignment Report"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={newItem.category}
                    onChange={e => setNewItem({ ...newItem, category: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="mandatory">Mandatory Statutory</option>
                    <option value="corroborative">Corroborative</option>
                    <option value="financial">Financial / Bank</option>
                    <option value="property">Property / Revenue</option>
                    <option value="digital">Digital / Electronic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Importance</label>
                  <select
                    value={newItem.importance}
                    onChange={e => setNewItem({ ...newItem, importance: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="critical">Critical (Mandatory)</option>
                    <option value="high">High Importance</option>
                    <option value="medium">Medium</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Legal Relevance / Purpose</label>
                <textarea
                  rows={2}
                  value={newItem.legalRelevance}
                  onChange={e => setNewItem({ ...newItem, legalRelevance: e.target.value })}
                  placeholder="Why is this document necessary under Indian statutory provisions..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Suggested Source</label>
                <input
                  type="text"
                  value={newItem.suggestedSource}
                  onChange={e => setNewItem({ ...newItem, suggestedSource: e.target.value })}
                  placeholder="e.g. Bank Branch / Sub-Registrar / India Post Portal"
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
                  Add Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

