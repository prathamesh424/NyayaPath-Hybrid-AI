'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Copy,
  Check,
  Edit3,
  Save,
  Scale,
  Sparkles,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Building,
} from 'lucide-react';
import {
  Case,
  CaseIntelligence,
  TimelineEvent,
  EvidenceItem,
  FollowUpQuestion,
  CaseBrief,
} from '@/types';
import { generateCaseBriefPdf } from '@/lib/pdfGenerator';
import { getAppSettings, saveCaseBrief } from '@/lib/storage';
import { useAuth } from '@/lib/authContext';

interface CaseBriefViewProps {
  caseInfo: Case;
  intelligence: CaseIntelligence | null;
  timeline: TimelineEvent[];
  evidence: EvidenceItem[];
  followUps: FollowUpQuestion[];
  existingBrief?: CaseBrief | null;
}

export default function CaseBriefView({
  caseInfo,
  intelligence,
  timeline,
  evidence,
  followUps,
  existingBrief,
}: CaseBriefViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states for editable brief
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [chamberInfo, setChamberInfo] = useState({
    advocateName: caseInfo.advocateName || 'Advocate on Record',
    lawFirmName: 'Legal Chamber',
    barCouncilNo: '',
  });

  useEffect(() => {
    setMounted(true);
    const settings = getAppSettings();
    setChamberInfo({
      advocateName: user?.fullName || settings.advocateName || caseInfo.advocateName || 'Advocate on Record',
      lawFirmName: user?.lawFirm || settings.lawFirmName || 'Legal Chamber',
      barCouncilNo: user?.barCouncilNo || settings.advocateBarCouncilNo || '',
    });
  }, [user, caseInfo.advocateName]);

  const advocateName = chamberInfo.advocateName;
  const lawFirmName = chamberInfo.lawFirmName;
  const barCouncilNo = chamberInfo.barCouncilNo;
  const [courtHeading, setCourtHeading] = useState(
    existingBrief?.courtHeading ||
      `IN THE COURT OF ${caseInfo.courtJurisdiction.toUpperCase()}`
  );
  const [caseCaption, setCaseCaption] = useState(
    existingBrief?.caseCaption ||
      `${caseInfo.clientName} (Complainant/Plaintiff)  VERSUS  Opposite Party (Accused/Defendant)`
  );
  const [summaryOfMatter, setSummaryOfMatter] = useState(
    existingBrief?.summaryOfMatter ||
      intelligence?.narrativeSummary ||
      caseInfo.summary ||
      'Matter arising from multilingual client consultations regarding disputed transactions.'
  );
  const [prayerAndRelief, setPrayerAndRelief] = useState(
    existingBrief?.prayerAndReliefSought ||
      `WHEREFORE, it is most respectfully prayed that this Hon'ble Court may be pleased to:\n(a) Pass appropriate orders/summons against the Respondent in accordance with law;\n(b) Grant ad-interim relief and protection of petitioner's rights pending trial;\n(c) Pass any further orders as deemed fit in the interest of justice.`
  );
  const [advocateNotes, setAdvocateNotes] = useState(
    existingBrief?.advocateNotes ||
      intelligence?.recommendedStrategy ||
      'Ensure electronic evidence certificate under Section 65B is annexed with audio transcripts.'
  );

  const handleDownloadPdf = () => {
    generateCaseBriefPdf({
      caseInfo,
      intelligence,
      timeline,
      evidence,
      followUps,
      advocateName,
      lawFirmName,
      barCouncilNo,
    });
  };

  const handleSaveBrief = async () => {
    const brief: CaseBrief = {
      id: existingBrief?.id || `brief-${caseInfo.id}`,
      caseId: caseInfo.id,
      caseNumber: caseInfo.caseNumber,
      courtHeading,
      caseCaption,
      summaryOfMatter,
      chronologicalTimeline: timeline,
      materialFacts: intelligence?.facts || [],
      evidenceIndex: evidence,
      missingGapsAndQuestions: followUps,
      prayerAndReliefSought: prayerAndRelief,
      advocateNotes,
      generatedAt: existingBrief?.generatedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveCaseBrief(brief);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCopyText = () => {
    const text = `
================================================================================
${courtHeading}
CASE NO: ${caseInfo.caseNumber}
================================================================================
IN THE MATTER OF:
${caseCaption}

I. STATUTORY PROVISIONS & CLASSIFICATION:
${(intelligence?.actsAndSections || []).map(s => `• ${s}`).join('\n')}

II. BRIEF SUMMARY & FACTS:
${summaryOfMatter}

III. CHRONOLOGICAL TIMELINE:
${timeline.map(t => `${t.date} | ${t.title} - ${t.description} (${t.isDisputed ? 'Disputed' : 'Admitted'})`).join('\n')}

IV. FINANCIAL CLAIMS:
${(intelligence?.financialClaims || []).map(f => `• ${f.item}: ${f.amount}`).join('\n')}

V. EVIDENCE & ANNEXURES:
${evidence.map((e, idx) => `[Annexure-${String.fromCharCode(65 + idx)}] ${e.title} (${e.status})`).join('\n')}

VI. PRAYER & RELIEF SOUGHT:
${prayerAndRelief}

SUBMITTED BY:
${advocateName}
${lawFirmName}
Reg: ${barCouncilNo}
================================================================================
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="bg-white dark:bg-[#070709] border border-stone-200 dark:border-zinc-800 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 transition-colors">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-lg">
            <Scale className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center space-x-2">
              <span>Court-Ready Case Brief</span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                Lawyer Ready
              </span>
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Formulated from client voice transcripts, timeline and statutory analysis
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Edit / Save Toggle */}
          {isEditing ? (
            <button
              onClick={handleSaveBrief}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg shadow-xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 px-3 py-2 rounded-lg transition-colors border border-stone-200 dark:border-stone-700"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Brief</span>
            </button>
          )}

          {/* Copy Brief Text */}
          <button
            onClick={handleCopyText}
            className="flex items-center space-x-1.5 text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 px-3 py-2 rounded-lg transition-colors border border-stone-200 dark:border-stone-700"
            title="Copy formatted text"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 px-3 py-2 rounded-lg transition-colors border border-stone-200 dark:border-stone-700"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          {/* Download Court-Ready PDF */}
          <button
            onClick={handleDownloadPdf}
            className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-4 py-2 rounded-lg shadow-xs transition-all"
          >
            <Download className="w-4 h-4 text-stone-950" />
            <span>Download Court-Ready PDF</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs px-4 py-2 rounded-lg flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Case brief modifications saved successfully!</span>
        </div>
      )}

      {/* FORMAL LEGAL BRIEF DOCUMENT */}
      <div className="bg-white dark:bg-stone-900 border-2 border-stone-300 dark:border-stone-700 rounded-xl p-8 sm:p-12 shadow-sm legal-court-document text-stone-900 dark:text-stone-100 space-y-8 print:border-none print:shadow-none print:p-0 transition-colors">
        {/* Court Heading */}
        <div className="text-center space-y-2 border-b-2 border-stone-900 dark:border-stone-200 pb-6">
          {isEditing ? (
            <input
              type="text"
              value={courtHeading}
              onChange={e => setCourtHeading(e.target.value)}
              className="w-full text-center font-serif font-bold text-base sm:text-lg uppercase border border-stone-300 dark:border-stone-700 rounded p-2 text-stone-900 dark:text-stone-100 bg-white dark:bg-stone-800"
            />
          ) : (
            <h1 className="font-serif font-bold text-base sm:text-lg uppercase tracking-wide text-stone-950 dark:text-stone-50">
              {courtHeading}
            </h1>
          )}

          <div className="flex items-center justify-center space-x-2 text-xs sm:text-sm font-serif font-semibold text-stone-700 dark:text-stone-300">
            <span>CASE / SUIT NUMBER:</span>
            <span className="font-mono text-stone-900 dark:text-stone-100 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded border border-stone-200 dark:border-stone-700">
              {caseInfo.caseNumber}
            </span>
          </div>
        </div>

        {/* Memo of Parties */}
        <div className="border border-stone-200 dark:border-stone-800 rounded-lg p-5 bg-stone-50/50 dark:bg-stone-850/50 space-y-4">
          <p className="font-serif font-bold text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
            IN THE MATTER OF:
          </p>

          <div className="flex justify-between items-center text-sm font-serif font-bold text-stone-950 dark:text-stone-100">
            <span>{caseInfo.clientName}</span>
            <span className="italic text-stone-600 dark:text-stone-400 text-xs font-normal">... PETITIONER / PLAINTIFF</span>
          </div>

          <div className="text-center text-xs font-bold text-stone-400 font-serif">VERSUS</div>

          <div className="flex justify-between items-center text-sm font-serif font-bold text-stone-950 dark:text-stone-100">
            <span>
              {intelligence?.parties?.find(p => p.role === 'accused' || p.role === 'respondent')?.name ||
                'Opposite Party / Accused'}
            </span>
            <span className="italic text-stone-600 dark:text-stone-400 text-xs font-normal">... RESPONDENT / DEFENDANT</span>
          </div>
        </div>

        {/* Section 1: Statutory Provisions */}
        <div className="space-y-3">
          <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
            I. STATUTORY PROVISIONS & LEGAL CLASSIFICATION
          </h2>
          <div className="space-y-1.5 pl-4 text-xs font-serif text-stone-800 dark:text-stone-200">
            {(intelligence?.actsAndSections || ['Applicable Indian Laws & Criminal/Civil Procedure Code']).map(
              (act, idx) => (
                <p key={idx} className="flex items-start space-x-2">
                  <span className="text-amber-700 dark:text-amber-400 font-bold">•</span>
                  <span>{act}</span>
                </p>
              )
            )}
          </div>
        </div>

        {/* Section 2: Synopsis of Matter */}
        <div className="space-y-3">
          <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
            II. SYNOPSIS & STATEMENT OF FACTS
          </h2>
          {isEditing ? (
            <textarea
              rows={6}
              value={summaryOfMatter}
              onChange={e => setSummaryOfMatter(e.target.value)}
              className="w-full text-xs font-serif text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700 rounded p-3 leading-relaxed focus:outline-none focus:border-amber-500 bg-white dark:bg-stone-800"
            />
          ) : (
            <p className="text-xs sm:text-sm font-serif text-stone-800 dark:text-stone-200 leading-relaxed text-justify whitespace-pre-line">
              {summaryOfMatter}
            </p>
          )}
        </div>

        {/* Section 3: Material Facts on Record */}
        {intelligence?.facts && intelligence.facts.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
              III. ADMITTED AND CRITICAL DISPUTED FACTS
            </h2>
            <div className="space-y-2 text-xs font-serif">
              {intelligence.facts.map((fact, idx) => (
                <div key={idx} className="p-2.5 rounded border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-850/40">
                  <span className="font-bold text-stone-900 dark:text-stone-100 mr-2">
                    Fact #{idx + 1} [{fact.category.toUpperCase()}]:
                  </span>
                  <span className="text-stone-800 dark:text-stone-200">{fact.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Chronological Timeline Table */}
        <div className="space-y-3">
          <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
            IV. CHRONOLOGICAL TABLE OF EVENTS
          </h2>
          <div className="overflow-x-auto border border-stone-200 dark:border-stone-800 rounded-lg">
            <table className="w-full text-left text-xs font-serif">
              <thead className="bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-b border-stone-200 dark:border-stone-700">
                <tr>
                  <th className="py-2 px-3 font-bold w-28">DATE</th>
                  <th className="py-2 px-3 font-bold">OCCURRENCE / PARTICULARS</th>
                  <th className="py-2 px-3 font-bold w-28 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-800 dark:text-stone-200">
                {timeline.map((event, idx) => (
                  <tr key={idx} className="hover:bg-stone-50 dark:hover:bg-stone-850/50">
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-900 dark:text-stone-100">{event.date}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-stone-950 dark:text-stone-100">{event.title}: </span>
                      <span>{event.description}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right italic text-[11px]">
                      {event.isDisputed ? (
                        <span className="text-rose-700 dark:text-rose-400 font-semibold">Disputed</span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Admitted</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 5: Financial Claims */}
        {intelligence?.financialClaims && intelligence.financialClaims.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
              V. PARTICULARS OF MONETARY & PROPERTY CLAIMS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-serif">
              {intelligence.financialClaims.map((claim, idx) => (
                <div key={idx} className="p-3 border border-stone-200 dark:border-stone-800 rounded-lg bg-stone-50 dark:bg-stone-850/60 flex justify-between items-center">
                  <span className="text-stone-700 dark:text-stone-300">{claim.item}</span>
                  <span className="font-mono font-bold text-stone-950 dark:text-stone-100 text-sm">{claim.amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 6: Evidence & Annexures Index */}
        <div className="space-y-3">
          <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
            VI. INDEX OF DOCUMENTS & ANNEXURES
          </h2>
          <div className="space-y-2 text-xs font-serif">
            {evidence.map((ev, idx) => (
              <div key={idx} className="flex items-center justify-between p-2.5 border border-stone-200 dark:border-stone-800 rounded bg-stone-50/40 dark:bg-stone-850/40">
                <div>
                  <span className="font-bold text-stone-900 dark:text-stone-100 mr-2">
                    Annexure-{String.fromCharCode(65 + idx)}:
                  </span>
                  <span className="text-stone-800 dark:text-stone-200">{ev.title}</span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 italic mt-0.5">Relevance: {ev.legalRelevance}</p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono ${
                    ev.status === 'collected'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  {ev.status === 'collected' ? 'COLLECTED' : 'PENDING'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 7: Prayer & Relief Sought */}
        <div className="space-y-3">
          <h2 className="font-serif font-bold text-sm text-stone-950 dark:text-stone-100 uppercase border-b border-stone-200 dark:border-stone-800 pb-1">
            VII. PRAYER & RELIEF SOUGHT
          </h2>
          {isEditing ? (
            <textarea
              rows={4}
              value={prayerAndRelief}
              onChange={e => setPrayerAndRelief(e.target.value)}
              className="w-full text-xs font-serif text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700 rounded p-3 focus:outline-none focus:border-amber-500 bg-white dark:bg-stone-800"
            />
          ) : (
            <p className="text-xs sm:text-sm font-serif text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
              {prayerAndRelief}
            </p>
          )}
        </div>

        {/* Section 8: Advocate Strategy & Notes */}
        <div className="space-y-2 bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60 rounded-xl p-4">
          <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Advocate Chamber Strategic Directions:</span>
          </h3>
          {isEditing ? (
            <textarea
              rows={2}
              value={advocateNotes}
              onChange={e => setAdvocateNotes(e.target.value)}
              className="w-full text-xs font-serif text-stone-900 dark:text-stone-100 border border-amber-300 dark:border-amber-700 rounded p-2 focus:outline-none bg-white dark:bg-stone-800"
            />
          ) : (
            <p className="text-xs font-serif text-amber-950 dark:text-amber-200 italic">{advocateNotes}</p>
          )}
        </div>

        {/* Advocate Signature Block */}
        <div className="pt-8 border-t-2 border-stone-900 dark:border-stone-200 flex flex-wrap justify-between items-end gap-6 text-xs font-serif">
          <div>
            <p className="font-bold text-stone-900 dark:text-stone-100">PLACE: {caseInfo.courtJurisdiction.split(',').pop()?.trim() || 'New Delhi'}</p>
            <p className="text-stone-700 dark:text-stone-300">DATE: {new Date().toLocaleDateString('en-IN')}</p>
          </div>

          <div className="text-right space-y-1">
            <p className="font-bold text-stone-900 dark:text-stone-100">{advocateName}</p>
            <p className="text-stone-700 dark:text-stone-300">{lawFirmName}</p>
            <p className="text-stone-600 dark:text-stone-400 font-mono text-[11px]">
              Bar Council Enrolment No: {barCouncilNo}
            </p>
            <div className="pt-4 text-stone-400 dark:text-stone-500 italic text-[11px]">
              [Advocate for Petitioner / Complainant]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

