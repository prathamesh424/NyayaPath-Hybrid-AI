'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  HelpCircle,
  FileCheck2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Gavel,
  Coins,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Printer,
  Sparkles,
} from 'lucide-react';
import { CaseType, LanguageCode, LawyerMeetingPrepKit } from '@/types';
import { generateLawyerPrepKit } from '@/lib/noticeEngine';

interface LawyerMeetingPrepProps {
  initialCaseType?: CaseType;
  initialSummary?: string;
}

export default function LawyerMeetingPrep({
  initialCaseType = 'property_dispute',
  initialSummary = 'Land possession and unregistered agreement dispute',
}: LawyerMeetingPrepProps) {
  const [caseType, setCaseType] = useState<CaseType>(initialCaseType);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('hi-IN');
  const [prepKit, setPrepKit] = useState<LawyerMeetingPrepKit>(() =>
    generateLawyerPrepKit(initialSummary, initialCaseType, 'hi-IN')
  );

  const handleCaseTypeChange = (type: CaseType) => {
    setCaseType(type);
    setPrepKit(generateLawyerPrepKit('', type, selectedLanguage));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white dark:bg-obsidian-900 border border-black/[0.06] dark:border-white/[0.08] rounded-2xl shadow-subtle overflow-hidden space-y-6 transition-colors">
      {/* Header */}
      <div className="p-5 sm:p-6 bg-obsidian-950 text-linen-100 border-b border-black/[0.08] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-brass-500/15 border border-brass-500/30 text-brass-400 flex items-center justify-center shadow-xs">
            <Briefcase className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-serif font-bold text-linen-100 tracking-tight">
                Lawyer Meeting & Hearing Prep Kit (वकील से मिलने की तैयारी)
              </h2>
              <span className="text-[10px] bg-brass-500/20 text-brass-300 border border-brass-500/30 font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                Citizen Prep
              </span>
            </div>
            <p className="text-xs text-linen-300/80">
              Never enter a lawyer's chamber unprepared • Sharp questions, document checklists & court guidance
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Case type selector */}
          <select
            value={caseType}
            onChange={e => handleCaseTypeChange(e.target.value as CaseType)}
            className="text-xs bg-obsidian-900 border border-white/10 text-linen-100 rounded-lg px-3 py-1.5 focus:outline-none focus:border-brass-400 cursor-pointer font-medium"
          >
            <option value="property_dispute" className="bg-obsidian-900 text-linen-100">Property / Land Dispute (जमीन / मकान)</option>
            <option value="traffic" className="bg-obsidian-900 text-linen-100">Traffic e-Challan / RTO (ट्रैफिक चालान)</option>
            <option value="consumer" className="bg-obsidian-900 text-linen-100">Consumer Dispute (ग्राहक संरक्षण)</option>
            <option value="cheque_bounce" className="bg-obsidian-900 text-linen-100">Sec 138 Cheque Bounce (चेक बाउंस)</option>
            <option value="commercial" className="bg-obsidian-900 text-linen-100">Commercial & Dues Recovery (पैसों की वसूली)</option>
            <option value="criminal" className="bg-obsidian-900 text-linen-100">Police / Bail Matter (पुलिस / ज़मानत)</option>
            <option value="family" className="bg-obsidian-900 text-linen-100">Family / Matrimonial (पारिवारिक)</option>
          </select>

          <button
            onClick={handlePrint}
            className="text-xs px-3 py-1.5 bg-obsidian-900 hover:bg-obsidian-850 text-linen-200 rounded-lg border border-white/10 hover:border-brass-500/40 flex items-center space-x-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-brass-400" />
            <span>Print Kit</span>
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* Section 1: Questions to Ask your Lawyer */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-4 h-4 text-brass-500 dark:text-brass-400" />
            <h3 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider font-mono">
              1. Key Questions to Ask the Advocate (वकील साहब से ये सवाल ज़रूर पूछें):
            </h3>
          </div>

          <div className="space-y-3">
            {prepKit.keyQuestionsToAskLawyer.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-black/[0.06] dark:border-white/[0.07] bg-linen-50/60 dark:bg-obsidian-850 hover:bg-white dark:hover:bg-obsidian-800/90 hover:border-brass-500/40 transition-all space-y-2 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-serif font-bold text-ink-900 dark:text-linen-100">
                    Q{idx + 1}. {item.question}
                  </span>
                  <span className="text-[10px] bg-brass-500/15 text-brass-700 dark:text-brass-300 px-2 py-0.5 rounded font-mono font-semibold shrink-0 ml-2 border border-brass-500/25">
                    Must Ask
                  </span>
                </div>

                {item.questionHindiOrMarathi && (
                  <p className="text-xs font-medium text-ink-800 dark:text-linen-200 bg-white dark:bg-obsidian-950 border border-black/[0.06] dark:border-white/[0.07] p-2.5 rounded-lg">
                    "{item.questionHindiOrMarathi}"
                  </p>
                )}

                <p className="text-[11px] text-ink-600 dark:text-linen-400 italic">
                  <strong className="text-brass-600 dark:text-brass-400 not-italic">Why this matters: </strong>
                  {item.whyThisMatters}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Documents to Pack in Your Bag */}
        <div className="space-y-3 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center space-x-2">
            <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider font-mono">
              2. Document Checklist to Carry (बैग में ये कागज़ात साथ लेकर जाएं):
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prepKit.documentsToCarry.map((doc, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-linen-50/60 dark:bg-obsidian-850 border border-black/[0.06] dark:border-white/[0.07] rounded-xl flex items-start space-x-3"
              >
                <div className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20">
                  <span className="text-xs font-bold font-mono">{idx + 1}</span>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs font-serif font-bold text-ink-900 dark:text-linen-100">{doc.name}</h4>
                    {doc.mandatory && (
                      <span className="text-[9px] bg-rose-500/15 text-rose-700 dark:text-rose-300 px-1.5 py-0.2 rounded font-bold uppercase font-mono border border-rose-500/25">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-500 dark:text-linen-400 mt-0.5">{doc.whyNeeded}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Step-by-Step Practical Next-Step Plan */}
        <div className="space-y-3 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-brass-500 dark:text-brass-400" />
            <h3 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider font-mono">
              3. Practical 3-Phase Next-Step Action Plan:
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {prepKit.stepByStepActionPlan.map((phase, idx) => (
              <div key={idx} className="bg-linen-50/60 dark:bg-obsidian-850 border border-black/[0.06] dark:border-white/[0.07] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.07] pb-2">
                  <h4 className="text-xs font-serif font-bold text-ink-900 dark:text-linen-100">{phase.phase}</h4>
                  <span className="text-[10px] font-mono text-brass-700 dark:text-brass-300 bg-brass-500/10 border border-brass-500/20 px-2 py-0.5 rounded font-semibold">
                    {phase.timeline}
                  </span>
                </div>
                <ul className="text-xs text-ink-700 dark:text-linen-300 space-y-1.5 pt-1 pl-1">
                  {phase.actions.map((action, aIdx) => (
                    <li key={aIdx} className="flex items-start space-x-1.5">
                      <span className="text-brass-500 dark:text-brass-400 font-bold">•</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Court Hearing Preparation & Courtroom Behavior */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="bg-brass-500/[0.04] dark:bg-brass-950/20 border border-brass-500/20 dark:border-brass-900/40 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-brass-800 dark:text-brass-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
              <Gavel className="w-4 h-4 text-brass-600 dark:text-brass-400" />
              <span>Courtroom Conduct & Hearing Tips:</span>
            </h4>
            <ul className="text-xs text-ink-800 dark:text-linen-200 space-y-1.5 pl-1 leading-relaxed">
              {prepKit.hearingPreparationTips.map((tip, idx) => (
                <li key={idx} className="flex items-start space-x-1.5">
                  <span className="font-bold text-brass-500 dark:text-brass-400">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-linen-50/60 dark:bg-obsidian-850 border border-black/[0.06] dark:border-white/[0.07] rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-ink-800 dark:text-linen-300 uppercase tracking-wider flex items-center space-x-1.5 font-mono">
              <Coins className="w-4 h-4 text-brass-500 dark:text-brass-400" />
              <span>Fees & Billing Questions:</span>
            </h4>
            <ul className="text-xs text-ink-700 dark:text-linen-300 space-y-1.5 pl-1 leading-relaxed">
              {prepKit.estimatedCostAndFeeQuestions.map((feeQ, idx) => (
                <li key={idx} className="flex items-start space-x-1.5">
                  <span className="font-bold text-brass-500 dark:text-brass-400">•</span>
                  <span>{feeQ}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

