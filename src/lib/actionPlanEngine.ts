// NyayaPath - Voice-First Multilingual Legal Action Planning Engine
import { LegalActionPlan, LanguageCode, RoadmapStep } from '@/types';
import { getLanguageMeta } from './languages';

export async function generateLegalActionPlan(params: {
  text: string;
  language?: LanguageCode;
  apiKey?: string;
}): Promise<LegalActionPlan> {
  const { text, language = 'hi-IN', apiKey } = params;
  const userText = text.trim();

  const geminiKey = apiKey?.trim() || process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || '';

  // 1. Try Gemini if key is provided
  if (geminiKey) {
    try {
      const plan = await callGeminiPlan(geminiKey, userText, language);
      if (plan) return plan;
    } catch (e) {
      console.warn('Gemini Action Plan failed, falling back:', e);
    }
  }

  // 2. Try Groq with active cloud models
  if (groqKey) {
    try {
      const plan = await callGroqPlan(groqKey, userText, language);
      if (plan) return plan;
    } catch (e) {
      console.warn('Groq Action Plan failed, falling back:', e);
    }
  }

  // 3. Try Free Public Cloud LLM (Keyless)
  try {
    const plan = await callFreePollinationsPlan(userText, language);
    if (plan) return plan;
  } catch (e) {
    console.warn('Free Cloud LLM failed, using built-in rule engine:', e);
  }

  // 4. Built-in Deterministic Indian Legal Reasoner (100% Reliability, Zero Latency, Highly Accurate Domain Matching)
  return generateHeuristicActionPlan(userText, language);
}

// ========================================================
// LLM Prompt Builder
// ========================================================
function buildPlanPrompt(text: string, lang: LanguageCode): string {
  const meta = getLanguageMeta(lang);
  const targetLang = meta.label;

  return `You are NyayaPath (न्यायपथ), an expert Indian Legal Aid and Action Planning Engine.
An ordinary Indian citizen has spoken their legal situation in ${targetLang} (${meta.nativeName}).
Analyze their problem carefully without inventing legal facts. 

IMPORTANT DOMAIN CLASSIFICATION RULES:
- If citizen mentions "चालान", "चलान", "challan", traffic, fine, penalty, vehicle, driving, helmet, license, speed, or signal, classify under "Traffic & Motor Vehicle Law" and "The Motor Vehicles Act, 1988" (NOT real estate / property).
- If citizen mentions cheque bounce, Sec 138, bank return memo, classify under "Banking & Commercial Disputes" and "Negotiable Instruments Act, 1881".
- If citizen mentions rent, eviction, tenant, landlord, classify under "Tenancy & Housing Law".
- If citizen mentions police summons, 41A, arrest, bail, FIR, classify under "Criminal Law & Police Powers" and "Code of Criminal Procedure / BNSS".
- If citizen mentions online fraud, OTP, bank debit, UPI scam, classify under "Cyber Crime & Banking Regulations" and "IT Act, 2000 & RBI Master Directions".
- If citizen mentions consumer goods, defective item, flipkart/amazon, refund, warranty, classify under "Consumer Protection Act, 2019".
- If citizen mentions salary, unpaid wages, job termination, PF, classify under "Labour & Employment Law".
- Only classify as "Land & Property Dispute" if land, plot, flat boundary, 7/12 extract, or ancestral land possession is explicitly stated.

CITIZEN STATEMENT:
"${text}"

Produce a strictly valid JSON object matching the following structure:
{
  "topic": string (e.g. "Traffic e-Challan Verification & Payment" or "Section 138 Cheque Dishonour Defense"),
  "category": string (e.g. "Traffic & Motor Vehicle Law", "Banking & Commercial", "Tenancy & Eviction", "Land & Property Dispute", "Criminal & Police Notice", "Cyber Financial Fraud", "Consumer Protection"),
  "statutoryAct": string (e.g. "The Motor Vehicles Act, 1988", "Section 138, Negotiable Instruments Act, 1881"),
  "plainExplanation": string (2-3 sentences explaining their legal situation in simple, clear English without legalese),
  "plainExplanationLocal": string (2-3 sentences explaining in natural ${targetLang} (${meta.nativeName}) to reassure the citizen and explain their status clearly),
  "legalRights": [string, string, string] (3 fundamental rights the citizen has under Indian law in this situation),
  "urgencyClock": {
    "level": "critical" | "high" | "medium",
    "deadlineText": string (e.g. "60 Days Before Virtual Court Referral", "15 Days from Notice Receipt", "24-48 Hours for Bank Freeze"),
    "warning": string (What happens if deadlines are missed)
  },
  "roadmap": [
    {
      "stepNumber": 1,
      "title": string,
      "description": string,
      "timeframe": string,
      "category": "urgent" | "evidence" | "notice" | "court"
    },
    {
      "stepNumber": 2,
      "title": string,
      "description": string,
      "timeframe": string,
      "category": "urgent" | "evidence" | "notice" | "court"
    },
    {
      "stepNumber": 3,
      "title": string,
      "description": string,
      "timeframe": string,
      "category": "urgent" | "evidence" | "notice" | "court"
    },
    {
      "stepNumber": 4,
      "title": string,
      "description": string,
      "timeframe": string,
      "category": "urgent" | "evidence" | "notice" | "court"
    }
  ],
  "followUpQuestions": [
    {
      "id": "q1",
      "questionEnglish": string,
      "questionLocal": string in ${targetLang},
      "whyItMatters": string
    },
    {
      "id": "q2",
      "questionEnglish": string,
      "questionLocal": string in ${targetLang},
      "whyItMatters": string
    }
  ],
  "timelineEvents": [
    {
      "id": "t1",
      "dateOrStage": string,
      "title": string,
      "description": string,
      "category": "incident" | "communication" | "notice" | "court"
    },
    {
      "id": "t2",
      "dateOrStage": string,
      "title": string,
      "description": string,
      "category": "incident" | "communication" | "notice" | "court"
    },
    {
      "id": "t3",
      "dateOrStage": string,
      "title": string,
      "description": string,
      "category": "incident" | "communication" | "notice" | "court"
    }
  ],
  "documentChecklist": [
    {
      "id": "d1",
      "name": string,
      "mandatory": true,
      "reason": string
    },
    {
      "id": "d2",
      "name": string,
      "mandatory": true,
      "reason": string
    },
    {
      "id": "d3",
      "name": string,
      "mandatory": false,
      "reason": string
    }
  ],
  "questionsToAskLawyer": [
    {
      "question": string,
      "questionLocal": string in ${targetLang},
      "reason": string
    },
    {
      "question": string,
      "questionLocal": string in ${targetLang},
      "reason": string
    }
  ],
  "immediateSteps": {
    "dos": [string, string],
    "donts": [string, string]
  }
}

Respond ONLY with strictly valid JSON. Do not wrap in markdown or explanation.`;
}

// ========================================================
// Normalizer: Guarantees 100% strict adherence to LegalActionPlan
// ========================================================
function normalizePlan(
  raw: any,
  userText: string,
  lang: LanguageCode,
  provider: string
): LegalActionPlan {
  const meta = getLanguageMeta(lang);

  const topic = raw.topic || 'Citizen Legal Action Plan';
  const category = raw.category || 'General Legal Matters';
  const statutoryAct = raw.statutoryAct || 'Indian Law & Civil Procedure';
  const plainExplanation = typeof raw.plainExplanation === 'string' ? raw.plainExplanation : userText;
  const plainExplanationLocal =
    typeof raw.plainExplanationLocal === 'string' && raw.plainExplanationLocal.trim().length > 0
      ? raw.plainExplanationLocal
      : plainExplanation;

  // Legal Rights
  let legalRights: string[] = [];
  if (Array.isArray(raw.legalRights) && raw.legalRights.length > 0) {
    legalRights = raw.legalRights.map((r: any) => (typeof r === 'string' ? r : r.title || String(r)));
  } else {
    legalRights = [
      'Right to due process of law before administrative or judicial sanctions.',
      'Right to verify evidence, records, and statutory basis of any penalty or demand.',
      'Right to contest false claims before the competent magistrate, tribunal, or appellate authority.',
    ];
  }

  // Urgency Clock
  let urgencyClock = {
    level: 'high' as 'critical' | 'high' | 'medium',
    deadlineText: 'Within 30 Days',
    warning: 'Missing statutory deadlines forfeits legal remedies under Indian law.',
  };
  if (raw.urgencyClock) {
    if (typeof raw.urgencyClock === 'string') {
      const lower = raw.urgencyClock.toLowerCase();
      const level =
        lower.includes('critical') || lower.includes('immediate')
          ? 'critical'
          : lower.includes('medium')
          ? 'medium'
          : 'high';
      urgencyClock = {
        level,
        deadlineText: raw.urgencyClock.length > 40 ? raw.urgencyClock.slice(0, 40) + '...' : raw.urgencyClock,
        warning: 'Failure to take action promptly may lead to adverse legal consequences or compounding penalties.',
      };
    } else if (typeof raw.urgencyClock === 'object') {
      urgencyClock = {
        level: ['critical', 'high', 'medium'].includes(raw.urgencyClock.level)
          ? raw.urgencyClock.level
          : 'high',
        deadlineText: raw.urgencyClock.deadlineText || 'Within statutory window',
        warning: raw.urgencyClock.warning || 'Adhere strictly to procedural timelines.',
      };
    }
  }

  // Roadmap (4 Steps)
  let roadmap: RoadmapStep[] = [];
  if (Array.isArray(raw.roadmap) && raw.roadmap.length > 0) {
    roadmap = raw.roadmap.map((step: any, idx: number) => {
      if (typeof step === 'string') {
        return {
          stepNumber: idx + 1,
          title: step.length > 50 ? step.slice(0, 50) + '...' : step,
          description: step,
          timeframe: idx === 0 ? 'Day 1 - 2' : idx === 1 ? 'Day 3 - 5' : idx === 2 ? 'Day 7 - 14' : 'Day 15 - 30',
          category: idx === 0 ? 'urgent' : idx === 1 ? 'evidence' : idx === 2 ? 'notice' : 'court',
        };
      }
      return {
        stepNumber: step.stepNumber || idx + 1,
        title: step.title || `Action Step ${idx + 1}`,
        description: step.description || String(step),
        timeframe: step.timeframe || (idx === 0 ? 'Immediate' : 'Day 2 - 4'),
        category: ['urgent', 'evidence', 'notice', 'court'].includes(step.category)
          ? step.category
          : 'urgent',
      };
    });
  }
  if (roadmap.length === 0) {
    roadmap = [
      {
        stepNumber: 1,
        title: 'Review Official Notice & Verify Claims',
        description: 'Examine the exact grounds, notice numbers, and dates on official portals or physical paperwork.',
        timeframe: 'Day 1 - 2',
        category: 'urgent',
      },
      {
        stepNumber: 2,
        title: 'Assemble Corroborative Evidence',
        description: 'Collect payment receipts, identity documents, and communication trails.',
        timeframe: 'Day 3 - 5',
        category: 'evidence',
      },
      {
        stepNumber: 3,
        title: 'Submit Formal Written Reply / Dispute',
        description: 'File your objection or pay compounding dues before the designated authority.',
        timeframe: 'Within Notice Period',
        category: 'notice',
      },
      {
        stepNumber: 4,
        title: 'Obtain Official Discharge Receipt',
        description: 'Ensure the matter is marked closed / disposed of in government records.',
        timeframe: 'Day 15 - 30',
        category: 'court',
      },
    ];
  }

  // Follow-up Questions
  let followUpQuestions = [];
  if (Array.isArray(raw.followUpQuestions) && raw.followUpQuestions.length > 0) {
    followUpQuestions = raw.followUpQuestions.map((q: any, idx: number) => {
      if (typeof q === 'string') {
        return {
          id: `q${idx + 1}`,
          questionEnglish: q,
          questionLocal: q,
          whyItMatters: 'Clarifies key facts to determine applicable legal provisions.',
        };
      }
      return {
        id: q.id || `q${idx + 1}`,
        questionEnglish: q.questionEnglish || q.question || 'What are the key dates?',
        questionLocal: q.questionLocal || q.questionHindiOrMarathi || q.questionEnglish || '',
        whyItMatters: q.whyItMatters || 'Essential for framing legal response.',
      };
    });
  } else {
    followUpQuestions = [
      {
        id: 'q1',
        questionEnglish: 'Do you have the official reference number, challan receipt, or written notice?',
        questionLocal: `क्या आपके पास आधिकारिक संदर्भ संख्या, चालान या लिखित नोटिस उपलब्ध है?`,
        whyItMatters: 'Determines the exact statutory authority and limitation window.',
      },
      {
        id: 'q2',
        questionEnglish: 'Have any administrative or court summons been served regarding this matter?',
        questionLocal: `क्या इस मामले में किसी अदालत या पुलिस स्टेशन से कोई समन प्राप्त हुआ है?`,
        whyItMatters: 'Establishes whether the dispute is at pre-litigation stage or already in court.',
      },
    ];
  }

  // Timeline Events
  let timelineEvents = [];
  if (Array.isArray(raw.timelineEvents) && raw.timelineEvents.length > 0) {
    timelineEvents = raw.timelineEvents.map((t: any, idx: number) => {
      if (typeof t === 'string') {
        return {
          id: `t${idx + 1}`,
          dateOrStage: `Stage ${idx + 1}`,
          title: t.slice(0, 40),
          description: t,
          category: 'notice' as const,
        };
      }
      return {
        id: t.id || `t${idx + 1}`,
        dateOrStage: t.dateOrStage || t.stage || `Stage ${idx + 1}`,
        title: t.title || 'Procedural Stage',
        description: t.description || '',
        category: ['incident', 'communication', 'notice', 'court'].includes(t.category)
          ? t.category
          : 'incident',
      };
    });
  } else {
    timelineEvents = [
      {
        id: 't1',
        dateOrStage: 'Initial Incident',
        title: 'Dispute / Notice Originated',
        description: 'Notice or grievance triggered under relevant legal provisions.',
        category: 'incident',
      },
      {
        id: 't2',
        dateOrStage: 'Current Stage',
        title: 'Action Planning & Evidence Assembly',
        description: 'Citizen reviews legal standing and gathers supporting documents.',
        category: 'communication',
      },
      {
        id: 't3',
        dateOrStage: 'Upcoming Milestone',
        title: 'Resolution / Hearing Window',
        description: 'Dispute resolved via payment, settlement, or judicial determination.',
        category: 'court',
      },
    ];
  }

  // Document Checklist
  let documentChecklist = [];
  if (Array.isArray(raw.documentChecklist) && raw.documentChecklist.length > 0) {
    documentChecklist = raw.documentChecklist.map((d: any, idx: number) => {
      if (typeof d === 'string') {
        return {
          id: `d${idx + 1}`,
          name: d,
          mandatory: idx < 2,
          reason: 'Verifies factual basis and procedural standing.',
        };
      }
      return {
        id: d.id || `d${idx + 1}`,
        name: d.name || 'Relevant Record',
        mandatory: typeof d.mandatory === 'boolean' ? d.mandatory : true,
        reason: d.reason || 'Needed for evidentiary record.',
      };
    });
  } else {
    documentChecklist = [
      {
        id: 'd1',
        name: 'Official notice, challan slip, or transaction reference',
        mandatory: true,
        reason: 'Contains violation code, claim amount, and issuing authority',
      },
      {
        id: 'd2',
        name: 'Government Photo ID Proof (Aadhaar / Driving License / PAN)',
        mandatory: true,
        reason: 'Establishes lawful identity and standing',
      },
      {
        id: 'd3',
        name: 'Prior communication, invoices, or bank proof',
        mandatory: false,
        reason: 'Corroborates defenses against wrongful demands',
      },
    ];
  }

  // Questions to ask lawyer
  let questionsToAskLawyer = [];
  if (Array.isArray(raw.questionsToAskLawyer) && raw.questionsToAskLawyer.length > 0) {
    questionsToAskLawyer = raw.questionsToAskLawyer.map((ql: any, idx: number) => {
      if (typeof ql === 'string') {
        return {
          question: ql,
          questionLocal: ql,
          reason: 'Protects citizen rights during advocacy.',
        };
      }
      return {
        question: ql.question || 'What is our primary legal remedy?',
        questionLocal: ql.questionLocal || ql.question || '',
        reason: ql.reason || 'Ensures proper legal strategy.',
      };
    });
  } else {
    questionsToAskLawyer = [
      {
        question: 'What is our best procedural defense to contest or compound this demand?',
        questionLocal: 'इस मामले में हमारे पास सबसे मजबूत कानूनी बचाव क्या है?',
        reason: 'Clarifies whether to pay, dispute, or seek quashing.',
      },
      {
        question: 'Does this issue involve risk of criminal prosecution or heavy penalties?',
        questionLocal: 'क्या इस मामले में किसी प्रकार की दंडात्मक या अदालती कार्रवाई का जोखिम है?',
        reason: 'Assesses statutory liability and need for anticipatory steps.',
      },
    ];
  }

  // Immediate Steps
  let immediateSteps = {
    dos: [
      'Preserve all official receipts, SMS notices, and payment proofs safely.',
      'Check official government portal status directly before acting.',
    ],
    donts: [
      'Never ignore statutory notices or delay beyond limitation windows.',
      'Never pay fines through unofficial third-party websites or unverified APKs.',
    ],
  };
  if (raw.immediateSteps) {
    if (Array.isArray(raw.immediateSteps)) {
      immediateSteps = {
        dos: raw.immediateSteps.slice(0, 2).map(String),
        donts: raw.immediateSteps.slice(2, 4).map(String),
      };
      if (immediateSteps.donts.length === 0) {
        immediateSteps.donts = ['Do not miss statutory timelines.', 'Do not act without legal guidance.'];
      }
    } else if (typeof raw.immediateSteps === 'object') {
      if (Array.isArray(raw.immediateSteps.dos) && raw.immediateSteps.dos.length > 0) {
        immediateSteps.dos = raw.immediateSteps.dos.map(String);
      }
      if (Array.isArray(raw.immediateSteps.donts) && raw.immediateSteps.donts.length > 0) {
        immediateSteps.donts = raw.immediateSteps.donts.map(String);
      }
    }
  }

  return {
    topic,
    category,
    statutoryAct,
    userSpeechOriginal: userText,
    userSpeechEnglish: userText,
    plainExplanation,
    plainExplanationLocal,
    legalRights,
    urgencyClock,
    roadmap,
    followUpQuestions,
    timelineEvents,
    documentChecklist,
    questionsToAskLawyer,
    immediateSteps,
    disclaimer: getStandardDisclaimer(),
    providerUsed: provider,
  };
}

// ========================================================
// LLM Provider Implementations
// ========================================================
async function callGeminiPlan(
  apiKey: string,
  text: string,
  lang: LanguageCode
): Promise<LegalActionPlan | null> {
  const prompt = buildPlanPrompt(text, lang);
  const models = ['gemini-2.0-flash', 'gemini-1.5-flash'];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const cleanJson = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      return normalizePlan(parsed, text, lang, `gemini (${model})`);
    } catch {
      continue;
    }
  }
  return null;
}

async function callGroqPlan(
  apiKey: string,
  text: string,
  lang: LanguageCode
): Promise<LegalActionPlan | null> {
  const prompt = buildPlanPrompt(text, lang);
  // Verified active chat completion models on Groq
  const models = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

  for (const model of models) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content:
                'You are NyayaPath (न्यायपथ), a Senior Indian Legal Aid Specialist. You provide accurate, factual legal analysis under Indian Law (Motor Vehicles Act, CPC, CrPC/BNSS, NI Act, etc.). Always output strictly valid JSON matching the requested schema.',
            },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.1,
        }),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) continue;
      const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
      return normalizePlan(parsed, text, lang, `groq (${model})`);
    } catch (e) {
      console.warn(`Groq model ${model} attempt failed:`, e);
    }
  }
  return null;
}

async function callFreePollinationsPlan(
  text: string,
  lang: LanguageCode
): Promise<LegalActionPlan | null> {
  const prompt = buildPlanPrompt(text, lang);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch('https://text.pollinations.ai/openai/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: 'You are an Indian Legal Action Planner. Output strictly valid JSON.' },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
    return normalizePlan(parsed, text, lang, 'free-cloud-llm');
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

// ========================================================
// Multilingual Explanations for 12 Indian Regional Languages
// ========================================================
function getIndicExplanation(
  scenario:
    | 'traffic'
    | 'cheque'
    | 'tenancy'
    | 'land'
    | 'police'
    | 'cyber'
    | 'consumer'
    | 'labour'
    | 'loan'
    | 'matrimonial'
    | 'general',
  lang: LanguageCode
): string {
  const table: Record<string, Partial<Record<LanguageCode, string>>> = {
    traffic: {
      'mr-IN':
        'ट्रॅफिक ई-चलान हे मोटार वाहन कायद्यानुसार जारी करण्यात आलेली नोटीस किंवा दंड आहे. आपण echallan.parivahan.gov.in या अधिकृत सरकारी पोर्टलवर जाऊन वाहन क्रमांक टाकून ऑनलाइन दंड भरू शकता. जर चलान चुकीचे आले असेल तर व्हर्च्युअल कोर्ट किंवा ट्रॅफिक कोर्टात दाद मागण्याचा तुम्हाला पूर्ण कायदेशीर अधिकार आहे.',
      'gu-IN':
        'ટ્રાફિક ઈ-ચલાન મોટર વાહન અધિનિયમ હેઠળ જારી કરવામાં આવેલી નોટિસ છે. તમે echallan.parivahan.gov.in પોર્ટલ પર ઓનલાઇન દંડ ભરી શકો છો અથવા ખોટો ચલાન હોય તો વર્ચ્યુઅલ કોર્ટમાં વાંધો નોંધાવી શકો છો.',
      'bn-IN':
        'ট্রাফিক চালান মোটর ভেহিকেলস অ্যাক্টের অধীনে জারি করা নোটিশ। আপনি echallan.parivahan.gov.in পোর্টালে অনলাইন জরিমানা প্রদান করতে পারেন অথবা অন্যায্য হলে ভার্চুয়াল আদালতে আপত্তি জানাতে পারেন।',
      'ta-IN':
        'போக்குவரத்து சலான் மோட்டார் வாகனச் சட்டத்தின் கீழ் வழங்கப்பட்ட அதிகாரப்பூர்வ அறிவிப்பாகும். echallan.parivahan.gov.in இணையதளத்தில் அபராதத்தை ஆன்லைனில் செலுத்தலாம் அல்லது தவறான சலான் எனில் விர்ச்சுவல் நீதிமன்றத்தில் முறையிடலாம்.',
      'te-IN':
        'ట్రాఫిక్ చలాన్ మోటారు వాహనాల చట్టం కింద జారీ చేసిన నోటీసు. మీరు echallan.parivahan.gov.in లో ఆన్‌లైన్ ద్వారా జరిమానా చెల్లించవచ్చు లేదా తప్పుగా వేసినట్లయితే వర్చువల్ కోర్టులో అభ్యంతరం తెలపవచ్చు.',
      'kn-IN':
        'ಸಂಚಾರ (ಟ್ರಾಫಿಕ್) ಚಲನ್ ಮೋಟಾರು ವಾಹನ ಕಾಯ್ದೆಯಡಿ ನೀಡಲಾದ ನೋಟಿಸ್ ಆಗಿದೆ. ನೀವು echallan.parivahan.gov.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಆನ್‌ಲೈನ್ ದಂಡ ಪಾವತಿಸಬಹುದು ಅಥವಾ ತಪ್ಪಾಗಿದ್ದರೆ ವರ್ಚುವಲ್ ಕೋರ್ಟ್‌ನಲ್ಲಿ ಆಕ್ಷೇಪಣೆ ಸಲ್ಲಿಸಬಹುದು.',
      'ml-IN':
        'ട്രാഫിക് ചലാൻ മോട്ടോർ വാഹന നിയമപ്രകാരം നൽകിയ നോട്ടീസാണ്. echallan.parivahan.gov.in പോർട്ടലിൽ ഓൺലൈനായി പിഴയടയ്ക്കാം, തെറ്റായ ചലാനാണെങ്കിൽ വെർച്വൽ കോടതിയിൽ ചോദ്യം ചെയ്യാം.',
      'pa-IN':
        'ਟ੍ਰੈਫਿਕ ਚਲਾਨ ਮੋਟਰ ਵਹੀਕਲ ਐਕਟ ਅਧੀਨ ਜਾਰੀ ਕੀਤਾ ਕਾਨੂੰਨੀ ਨੋਟਿਸ ਹੈ। ਤੁਸੀਂ echallan.parivahan.gov.in ਪੋਰਟਲ \'ਤੇ ਆਨਲਾਈਨ ਜੁਰਮਾਨਾ ਭਰ ਸਕਦੇ ਹੋ ਜਾਂ ਗਲਤ ਚਲਾਨ ਹੋਣ \'ਤੇ ਵਰਚੁਅਲ ਅਦਾਲਤ ਵਿੱਚ ਚੁਣੌਤੀ ਦੇ ਸਕਦੇ ਹੋ।',
      'or-IN':
        'ଟ୍ରାଫିକ୍ ଚାଲାଣ ମୋଟର ଯାନ ଆଇନ ଅନୁଯାୟୀ ଏକ ନୋଟିସ୍ ଅଟେ। ଆପଣ echallan.parivahan.gov.in ରେ ଅନଲାଇନ୍ ଜୋରିମାନା ଦେଇପାରିବେ କିମ୍ବା ଭର୍ଚୁଆଲ୍ କୋର୍ଟରେ ଆପତ୍ତି କରିପାରିବେ।',
      'as-IN':
        'ট্ৰেফিক চালান মটৰ বাহন আইনৰ অধীনত জাৰি কৰা আইনী জাননী। আপুনি echallan.parivahan.gov.in প’ৰ্টেলত অনলাইন জৰিমনা পৰিশোধ কৰিব পাৰে বা ভুল হ’লে ভাৰ্চুৱেল আদালতত আপত্তি কৰিব পাৰে।',
      'ur-IN':
        'ٹریفک چالان موٹر وہیکلز ایکٹ کے تحت جاری کردہ نوٹس ہے۔ آپ echallan.parivahan.gov.in پر آن لائن جرمانہ ادا کر سکتے ہیں یا غلط ہونے کی صورت میں ورچوئل کورٹ میں اعتراض داخل کر سکتے ہیں۔',
      'hi-IN':
        'ट्रैफिक चालान मोटर वाहन अधिनियम, 1988 के तहत जारी किया गया कानूनी नोटिस या जुर्माना है। आप आधिकारिक Parivahan e-Challan पोर्टल (echallan.parivahan.gov.in) पर जाकर अपने वाहन नंबर या चालान नंबर से इसका ऑनलाइन भुगतान कर सकते हैं। यदि चालान गलत कटा है, तो आपको वर्चुअल कोर्ट में आपत्ति दर्ज करने का पूरा अधिकार है।',
    },
    cheque: {
      'mr-IN':
        'चेक बाऊन्सची नोटीस ही कोर्टात केस दाखल करण्यापूर्वीची कायदेशीर नोटीस असते. नोटीस हातात मिळाल्यापासून तुम्हाला १५ दिवसांची मुदत मिळते. या मुदतीत वकिलामार्फत रीतसर उत्तर देणे किंवा तडजोड करणे अत्यंत गरजेचे आहे.',
      'gu-IN':
        'ચેક બાઉન્સની નોટિસ કોર્ટ કેસ દાખલ કરતા પહેલાની કાયદેસર સૂચના છે. નોટિસ મળ્યા પછી તમને 15 દિવસનો સમય મળે છે જેમાં વકીલ દ્વારા યોગ્ય જવાબ આપવો અથવા રકમ પતાવવી જરૂરી છે.',
      'bn-IN':
        'চেক বাউন্সের নোটিশ আদালত মামলা করার পূর্ববর্তী বাধ্যতামূলক আইনি বিজ্ঞপ্তি। নোটিশ পাওয়ার পর থেকে আপনি ১৫ দিনের সময় পাবেন যাতে উকিলের মাধ্যমে উত্তর দেওয়া যায়।',
      'ta-IN':
        'செக் பவுன்ஸ் நோட்டீஸ் என்பது நீதிமன்ற வழக்கு தொடர்வதற்கு முன் அளிக்கப்படும் சட்டப்பூர்வ எச்சரிக்கை ஆகும். நோட்டீஸ் கிடைத்த நாளிலிருந்து 15 நாட்களுக்குள் உரிய சட்டப் பதில் அளிக்க வேண்டும்.',
      'te-IN':
        'చెక్ బౌన్స్ నోటీసు కోర్టులో కేసు వేయడానికి ముందు ఇచ్చే చట్టబద్ధమైన సమాచారం. నోటీసు అందిన 15 రోజుల్లోగా న్యాయవాది ద్వారా తగిన సమాధానం ఇవ్వడం అవసరం.',
      'kn-IN':
        'ಚೆಕ್ ಬೌನ್ಸ್ ನೋಟಿಸ್ ನ್ಯಾಯಾಲಯದಲ್ಲಿ ಪ್ರಕರಣ ದಾಖಲಿಸುವ ಮುನ್ನ ನೀಡುವ ಶಾಸನಬದ್ಧ ಮುನ್ಸೂಚನೆಯಾಗಿದೆ. ನೋಟಿಸ್ ತಲುಪಿದ 15 ದಿನಗಳಲ್ಲಿ ವಕೀಲರ ಮೂಲಕ ಕಾನೂನು ಉತ್ತರ ನೀಡಬೇಕು.',
      'ml-IN':
        'ചെക്ക് മടങ്ങിയതിൻ്റെ നോട്ടീസ് കോടതി കേസിന് മുന്നോടിയായുള്ള നിയമപരമായ അറിയിപ്പാണ്. നോട്ടീസ് ലഭിച്ച് 15 ദിവസത്തിനകം വക്കീൽ മുഖേന മറുപടി നൽകേണ്ടതുണ്ട്.',
      'pa-IN':
        'ਚੈੱਕ ਬਾਊਂਸ ਦਾ ਨੋਟਿਸ ਅਦਾਲਤ ਵਿੱਚ ਕੇਸ ਦਰਜ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਦੀ ਕਾਨੂੰਨੀ ਚੇਤਾਵਨੀ ਹੈ। ਨੋਟਿਸ ਮਿਲਣ ਤੋਂ ਬਾਅਦ ਤੁਹਾਨੂੰ 15 ਦਿਨਾਂ ਦਾ ਸਮਾਂ ਮਿਲਦਾ ਹੈ ਜਿਸ ਵਿੱਚ ਵਕੀਲ ਰਾਹੀਂ ਜਵਾਬ ਭੇਜਣਾ ਲਾਜ਼ਮੀ ਹੈ।',
      'or-IN':
        'ଚେକ୍ ବାଉନ୍ସ ନୋଟିସ୍ କୋର୍ଟ କେସ୍ ପୂର୍ବରୁ ଆଇନଗତ ଚେତାବନୀ ଅଟେ। ନୋଟିସ୍ ମିଳିବାର ୧୫ ଦିନ ମଧ୍ୟରେ ଓକିଲଙ୍କ ଜରିଆରେ ଉତ୍ତର ଦେବା ଆବଶ୍ୟକ।',
      'as-IN':
        'চেক বাউন্সৰ জাননী আদালতত গোচৰ তৰাৰ পূৰ্বে আইনী সতৰ্কবাৰ্তা। জাননী লাভ কৰাৰ ১৫ দিনৰ ভিতৰত অধিবক্তাৰ জৰিয়তে উত্তৰ দিয়া প্ৰয়োজন।',
      'ur-IN':
        'چیک باؤنس کا نوٹس عدالتی کارروائی سے قبل ایک قانونی وارننگ ہے۔ نوٹس موصول ہونے سے 15 دنوں کے اندر وکیل کے ذریعے جواب دینا ضروری ہے۔',
      'hi-IN':
        'चेक बाउंस का नोटिस कोर्ट केस से पहले की अनिवार्य कानूनी सूचना है। कानून आपको नोटिस मिलने से 15 दिन की मोहलत देता है। इन 15 दिनों के भीतर वकील के माध्यम से जवाब भेजना या राशि का निपटारा करना जरूरी है।',
    },
    tenancy: {
      'mr-IN':
        'घरमालक तुम्हाला जबरदस्तीने घराबाहेर काढू शकत नाही, विजेचे किंवा पाण्याचे कनेक्शन कापू शकत नाही. कायद्यानुसार घरमालकाला कोर्टातून रीतसर आदेश मिळवावा लागतो.',
      'gu-IN':
        'મકાન માલિક તમને બળજબરીથી ઘર ખાલી કરાવી શકતો નથી કે વીજળી-પાણી કનેક્શન કાપી શકતો નથી. કાયદા મુજબ કોર્ટના આદેશ વગર બહાર કાઢી શકાતા નથી.',
      'bn-IN':
        'বাড়িওয়ালা জোরপূর্বক আপনাকে উচ্ছেদ করতে পারে না বা জল-বিদ্যুতের লাইন কাটতে পারে না। আইনানুযায়ী উপযুক্ত আদালতের আদেশ ছাড়া উচ্ছেদ বেআইনি।',
      'ta-IN':
        'வீட்டு உரிமையாளர் உங்களை வலுக்கட்டாயமாக வெளியேற்றவோ மின்சாரம் அல்லது குடிநீர் இணைப்பைத் துண்டிக்கவோ சட்டப்படி அனுமதியில்லை.',
      'te-IN':
        'ఇంటి యజమాని బలవంతంగా మిమ్మల్ని ఖాళీ చేయించలేరు, నీటి లేదా విద్యుత్ సరఫరాను నిలిపివేయలేరు. చట్టబద్ధమైన కోర్టు ఉత్తర్వు లేకుండా తొలగించడం చెల్లదు.',
      'kn-IN':
        'ಮನೆಮಾಲೀಕರು ಬಲವಂತವಾಗಿ ನಿಮ್ಮನ್ನು ಮನೆಯಿಂದ ಹೊರಹಾಕಲು ಅಥವಾ ನೀರು-ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಲು ಕಾನೂನಿನಲ್ಲಿ ಅವಕಾಶವಿಲ್ಲ.',
      'ml-IN':
        'വീട്ടുടമസ്ഥന് നിങ്ങളെ നിർബന്ധിച്ച് ഇറക്കിവിടാനോ വൈദ്യുതി, കുടിവെള്ള കണക്ഷനുകൾ വിച്ഛേദിക്കാനോ നിയമപരമായി സാധ്യമല്ല.',
      'pa-IN':
        'ਮਕਾਨ ਮਾਲਕ ਤੁਹਾਨੂੰ ਜ਼ਬਰਦਸਤੀ ਘਰੋਂ ਨਹੀਂ ਕੱਢ ਸਕਦਾ ਅਤੇ ਨਾ ਹੀ ਬਿਜਲੀ-ਪਾਣੀ ਦਾ ਕੁਨੈਕਸ਼ਨ ਕੱਟ ਸਕਦਾ ਹੈ। ਅਦਾਲਤੀ ਹੁਕਮਾਂ ਤੋਂ ਬਿਨਾਂ ਬੇਦਖ਼ਲੀ ਗੈਰ-ਕਾਨੂੰਨੀ ਹੈ।',
      'or-IN':
        'ଘରମାଲିକ ଆପଣଙ୍କୁ ବଳପୂର୍ବକ ଉଚ୍ଛେଦ କରିପାରିବେ ନାହିଁ କିମ୍ବା ବିଜୁଳି-ପାଣି ସଂଯୋଗ କାଟିପାରିବେ ନାହିଁ।',
      'as-IN':
        'ঘৰৰ মালিকে আপোনাক বলপূৰ্বকভাৱে উচ্ছেদ কৰিব নোৱাৰে বা বিজুলী-পানীৰ সংযোগ বিচ্ছিন্ন কৰিব নোৱাৰে।',
      'ur-IN':
        'مکان مالک آپ کو زبردستی گھر سے نہیں نکال سکتا اور نہ ہی بجلی یا پانی کا کنکشن کاٹ سکتا ہے۔ عدالت کے حکم کے بغیر بے دخلی غیر قانونی ہے۔',
      'hi-IN':
        'मकान मालिक आपको जबरन घर से बाहर नहीं निकाल सकता, न ही बिजली-पानी का कनेक्शन काट सकता है। कानून के अनुसार मकान मालिक को सक्षम अदालत से विधिवत आदेश लेना अनिवार्य है।',
    },
    land: {
      'mr-IN':
        'जमिनीवर बेकायदेशीर ताबा किंवा कुंपण तोडणे हा गुन्हा आहे. तुमच्याकडे ७/१२ उतारा आणि प्रत्यक्ष ताबा असल्यास दिवाणी न्यायालयात मनाई हुकूम (Injunction Stay) मिळवता येतो.',
      'gu-IN':
        'જમીન પર ગેરકાયદેસર કબ્જો કરવાનો પ્રયાસ ગુનો છે. મહેસૂલી રેકોર્ડ અને કબ્જો હોય તો સિવિલ કોર્ટમાંથી સ્ટે ઓર્ડર મેળવી શકાય છે.',
      'bn-IN':
        'জমিতে বেআইনিভাবে সীমানা ভাঙা বা দখল করার চেষ্টা অপরাধ। খতিয়ান ও দখলের ভিত্তিতে দেওয়ানি আদালতে নিষেধাজ্ঞা আবেদন করা যায়।',
      'ta-IN':
        'நிலத்தில் அத்துமீறி நுழைவது குற்றமாகும். பட்டா மற்றும் அனுபவ உரிமையின் அடிப்படையில் நீதிமன்றத்தில் தடை ஆணை பெறலாம்.',
      'te-IN':
        'భూమిలోకి అక్రమంగా ప్రవేశించడం చట్టవిరుద్ధం. రెవెन्यू రికార్డులు ఆధారంగా కోర్టు నుండి ఇంజంక్షన్ ఆర్డర్ పొందవచ్చు.',
      'kn-IN':
        'ಜಮೀನಿಗೆ ಅಕ್ರಮ ಪ್ರವೇಶ ಮಾಡುವುದು ಅಪರಾಧ. ಪಹಣಿ ಹಾಗೂ ಸ್ವಾಧೀನದ ಆಧಾರದ ಮೇಲೆ ಸಿವಿಲ್ ನ್ಯಾಯಾಲಯದಿಂದ ತಡೆಯಾಜ್ಞೆ ಪಡೆಯಬಹುದು.',
      'ml-IN':
        'ഭൂമിയിൽ അതിക്രമിച്ച് കയറുന്നത് നിയമവിരുദ്ധമാണ്. രേഖകളുടെ അടിസ്ഥാനത്തിൽ സിവിൽ കോടതിയിൽ നിന്ന് സ്റ്റേ ഓർഡർ നേടാം.',
      'pa-IN':
        'ਜ਼ਮੀਨ ਤੇ ਨਾਜਾਇਜ਼ ਕਬਜ਼ਾ ਕਰਨ ਦਾ ਯਤਨ ਕਾਨੂੰਨੀ ਅਪਰਾਧ ਹੈ। ਮਾਲ ਰਿਕਾਰਡ ਦੇ ਆਧਾਰ ਤੇ ਦੀਵਾਨੀ ਅਦਾਲਤ ਤੋਂ ਸਟੇਅ ਲਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
      'or-IN':
        'ଜମିରେ ବେଆଇନ ପ୍ରବେଶ ଅପରାଧ ଅଟେ। ପଟ୍ଟା ଓ ଦଖଲ ଆଧାରରେ କୋର୍ଟରୁ ରହିତାଦେଶ ଅଣାଯାଇପାରେ।',
      'as-IN':
        'মাটিত অবৈধ প্ৰৱেশ আইনবিৰুদ্ধ। মাটিৰ পট্টা আৰু দখলৰ ভিত্তিত আদালতৰ পৰা স্থগিতাদেশ ল’ব পাৰি।',
      'ur-IN':
        'زمین پر غیر قانونی قبضہ کرنے کی کوشش فوجداری جرم ہے۔ ریونیو ریکارڈ اور قبضے کی بنیاد پر سول کورٹ سے حکم امتناعی حاصل کیا جا سکتا ہے۔',
      'hi-IN':
        'जमीन पर अवैध रूप से कब्जा करना या सीमा विवाद उत्पन्न करना दीवानी व कानूनी मामला है। आपके पास खसरा-खतौनी और कब्जा होने पर आप सिविल कोर्ट से तत्काल स्टे ऑर्डर ले सकते हैं।',
    },
    police: {
      'mr-IN':
        'कलम ४१ए ची नोटीस ही तपासात सहकार्य करण्यासाठी असते, अटक करण्यासाठी नव्हे. सर्वोच्च न्यायालयाच्या नियमांनुसार हजर राहिल्यास पोलीस थेट अटक करू शकत नाहीत.',
      'gu-IN':
        'કલમ 41A ની નોટિસ તપાસમાં હાજર રહેવા માટે છે, ધરપકડ માટે નહીં. તપાસમાં સહકાર આપતાં પોલીસ સીધી ધરપકડ કરી શકતી નથી.',
      'bn-IN':
        'ধারা ৪১এ নোটিশ তদন্তে সহযোগিতার জন্য, গ্রেফতারের জন্য নয়। নির্দিষ্ট সময়ে উপস্থিত হয়ে সহযোগিতা করলে পুলিশ সরাসরি গ্রেফতার করতে পারে না।',
      'ta-IN':
        'பிரிவு 41A நோட்டீஸ் விசாரணைக்கு ஆஜராக மட்டுமே, கைது செய்வதற்கு அல்ல. உச்சநீதிமன்ற வழிகாட்டுதலின்படி ஒத்துழைத்தால் காவல்துறை கைது செய்ய முடியாது.',
      'te-IN':
        'సెక్షన్ 41A నోటీసు విచారణకు హాజరు కావడానికి మాత్రమే, అరెస్ట్ చేయడానికి కాదు. విచారణకు సహకరిస్తే పోలీసులు నేరుగా అరెస్ట్ చేయలేరు.',
      'kn-IN':
        'ಸೆಕ್ಷನ್ 41ಎ ನೋಟಿಸ್ ತನಿಖೆಗೆ ಹಾಜರಾಗಲು ಮಾತ್ರ, ಬಂಧನಕ್ಕಲ್ಲ. ಸುಪ್ರೀಂ ಕೋರ್ಟ್ ನಿಯಮಾವಳಿ ಪ್ರಕಾರ ವಿಚಾರಣೆಗೆ ಸಹಕರಿಸಿದರೆ ನೇರವಾಗಿ ಬಂಧಿಸಲಾಗುವುದಿಲ್ಲ.',
      'ml-IN':
        'സെക്ഷൻ 41A നോട്ടീസ് അന്വേഷണത്തിൽ ഹാജരാകാൻ വേണ്ടിയുള്ളതാണ്, അറസ്റ്റിനല്ല. അന്വേഷണത്തോട് സഹകരിച്ചാൽ പോലീസിന് നേരിട്ട് അറസ്റ്റ് ചെയ്യാനാവില്ല.',
      'pa-IN':
        'ਧਾਰਾ 41A ਦਾ ਨੋਟਿਸ ਜਾਂਚ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਲਈ ਹੈ, ਗ੍ਰਿਫ਼ਤਾਰੀ ਲਈ ਨਹੀਂ। ਸੁਪਰੀਮ ਕੋਰਟ ਦੇ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਜਾਂਚ ਵਿੱਚ ਸਹਿਯੋਗ ਦੇਣ ਤੇ ਪੁਲਿਸ ਗ੍ਰਿਫ਼ਤਾਰ ਨਹੀਂ ਕਰ ਸਕਦੀ।',
      'or-IN':
        'ଧାରା ୪୧ଏ ନୋଟିସ୍ ତଦନ୍ତରେ ସହଯୋଗ ପାଇଁ, ଗିରଫ ପାଇଁ ନୁହେଁ।',
      'as-IN':
        'ধাৰা ৪১এ জাননী তদন্তত অংশগ্ৰহণৰ বাবেহে, গ্ৰেপ্তাৰ কৰাৰ বাবে নহয়।',
      'ur-IN':
        'دفعہ 41A کا نوٹس تفتیش میں شامل ہونے کے لیے ہے، گرفتاری کے لیے نہیں۔ تعاون کرنے کی صورت میں پولیس براہ راست گرفتار نہیں کر سکتی۔',
      'hi-IN':
        'धारा 41A का नोटिस जांच में शामिल होने के लिए है, गिरफ्तारी के लिए नहीं। सुप्रीम कोर्ट के दिशा-निर्देशों के अनुसार सहयोग करने पर पुलिस सीधे गिरफ्तार नहीं कर सकती।',
    },
    cyber: {
      'mr-IN':
        'ऑनलाइन फसवणूक झाल्यास पहिल्या २४ तासांत १९३० हेल्पलाईनवर कॉल करा किंवा cybercrime.gov.in वर तक्रार नोंदवा. त्वरित तक्रार केल्यास फसवणुकीची रक्कम गोठवली जाते.',
      'gu-IN':
        'ઓનલાઇન નાણાકીય છેતરપિંડી થાય તો તાત્કાલિક 1930 હેલ્પલાઇન પર કોલ કરો. 24 કલાકમાં ફરિયાદ કરવાથી ફ્રોડ થયેલી રકમ ખાતામાં ફ્રીઝ થઈ શકે છે.',
      'bn-IN':
        'সাইবার আর্থিক প্রতারণার শিকার হলে অবিলম্বে ১৯৩০ হেল্পলাইনে কল করুন বা cybercrime.gov.in-এ অভিযোগ করুন। দ্রুত অভিযোগ জানালে টাকা আটকে রাখা সম্ভব।',
      'ta-IN':
        'சைபர் நிதி மோசடி நடந்தால் உடனடியாக 1930 உதவி எண்ணை அழைக்கவும் அல்லது cybercrime.gov.in இல் புகார் செய்யவும். 24 மணி நேரத்திற்குள் புகார் அளித்தால் பணத்தை முடக்க முடியும்.',
      'te-IN':
        'ఆన్‌లైన్ మోసం జరిగిన వెంటనే 1930 హెల్ప్‌లైన్‌కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు చేయండి. త్వరగా రిపోర్ట్ చేస్తే నగదును ఫ్రీజ్ చేయవచ్చు.',
      'kn-IN':
        'ಆನ್‌ಲೈನ್ ಹಣಕಾಸು ವಂಚನೆಯಾದರೆ ತಕ್ಷಣ 1930 ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ cybercrime.gov.in ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.',
      'ml-IN':
        'ഓൺലൈൻ സാമ്പത്തിക തട്ടിപ്പ് ഉണ്ടായാൽ ഉടൻ തന്നെ 1930 എന്ന ഹെൽപ്പ് ലൈനിൽ വിളിക്കുക അല്ലെങ്കിൽ cybercrime.gov.in ൽ പരാതിപ്പെടുക.',
      'pa-IN':
        'ਸਾਈਬਰ ਧੋਖਾਧੜੀ ਹੋਣ ਤੇ ਤੁਰੰਤ 1930 ਹੈਲਪਲਾਈਨ ਤੇ ਕਾਲ ਕਰੋ ਜਾਂ cybercrime.gov.in ਤੇ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰਵਾਓ।',
      'or-IN':
        'ଅନଲାଇନ୍ ଠକେଇ ହେଲେ ତୁରନ୍ତ ୧୯୩୦ ହେଲ୍ପଲାଇନ୍ ରେ କଲ୍ କରନ୍ତୁ କିମ୍ବା cybercrime.gov.in ରେ ଅଭିଯୋଗ କରନ୍ତୁ।',
      'as-IN':
        'অনলাইন বিত্তীয় প্ৰতাৰণা হ’লে তৎক্ষণাত ১৯৩০ নম্বৰত ফোন কৰক বা cybercrime.gov.in ত অভিযোগ দাখিল কৰক।',
      'ur-IN':
        'سائبر فراڈ کی صورت میں فوری طور پر 1930 پر کال کریں یا cybercrime.gov.in پر شکایت درج کریں۔ رقوم کو منجمد کرایا جا سکتا ہے۔',
      'hi-IN':
        'साइबर वित्तीय धोखाधड़ी होने पर तुरंत 1930 हेल्पलाइन पर कॉल करें या cybercrime.gov.in पर शिकायत दर्ज करें। शुरुआती घंटों में रिपोर्ट करने से राशि बैंक में होल्ड की जा सकती है।',
    },
    general: {
      'mr-IN':
        'तुमच्या कायदेशीर परिस्थितीचे विश्लेषण करण्यात आले आहे. खाली दिलेली कृती योजना व पायऱ्या काळजीपूर्वक वाचा आणि वकिलांशी सल्लामसलत करा.',
      'gu-IN':
        'તમારી કાનૂની પરિસ્થિતિનું મૂલ્યાંકન કરવામાં આવ્યું છે. નીચે આપેલા એક્શન પ્લાન મુજબ આગળના પગલાં ભરો.',
      'bn-IN':
        'আপনার আইনি পরিস্থিতি পর্যালোচনা করা হয়েছে। নিচে প্রদত্ত পদক্ষেপগুলি অনুসরণ করুন এবং আইনজীবীর পরামর্শ নিন।',
      'ta-IN':
        'உங்கள் சட்ட நிலை ஆய்வு செய்யப்பட்டுள்ளது. கீழே உள்ள செயல் திட்டத்தின்படி அடுத்த கட்ட நடவடிக்கைகளை மேற்கொள்ளவும்.',
      'te-IN':
        'మీ చట్టపరమైన పరిస్థితి సమీక్షించబడింది. క్రింది కార్యాచరణ ప్రణాళిక ఆధారంగా తదుపరి చర్యలు తీసుకోండి.',
      'kn-IN':
        'ನಿಮ್ಮ ಕಾನೂನು ಪರಿಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಕೆಳಗಿನ ಕ್ರಿಯಾ ಯೋಜನೆಯ ಪ್ರಕಾರ ಮುಂದಿನ ಕ್ರಮಗಳನ್ನು ಕೈಗೊಳ್ಳಿ.',
      'ml-IN':
        'നിങ്ങളുടെ നിയമപരമായ സാഹചര്യം പരിശോധിച്ചു. ചുവടെ നൽകിയിരിക്കുന്ന കർമ്മപദ്ധതി പ്രകാരം മുന്നോട്ട് പോകുക.',
      'pa-IN':
        'ਤੁਹਾਡੀ ਕਾਨੂੰਨੀ ਸਥਿਤੀ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕੀਤਾ ਗਿਆ ਹੈ। ਹੇਠਾਂ ਦਿੱਤੀ ਕਾਰਜ ਯੋਜਨਾ ਅਨੁਸਾਰ ਅਗਲੇ ਕਦਮ ਚੁੱਕੋ।',
      'or-IN':
        'ଆପଣଙ୍କ ଆଇନଗତ ସ୍ଥିତିର ସମୀକ୍ଷା କରାଯାଇଛି। ନିମ୍ନ କାର୍ଯ୍ୟ ଯୋଜନା ଅନୁଯାୟୀ ପଦକ୍ଷେପ ନିଅନ୍ତୁ।',
      'as-IN':
        'আপোনাৰ আইনী পৰিস্থিতি বিশ্লেষণ কৰা হৈছে। তলত দিয়া কাৰ্য পৰিকল্পনা অনুসৰি পদক্ষেপ লওক।',
      'ur-IN':
        'آپ کی قانونی صورتحال کا جائزہ لیا گیا ہے۔ درج ذیل ایکشن پلان کے مطابق قانونی اقدامات کریں۔',
      'hi-IN':
        'आपकी कानूनी स्थिति का विश्लेषण किया गया है। नीचे दिए गए एक्शन प्लान के अनुसार अपने कानूनी अधिकारों की रक्षा करें और उचित मंच पर कदम उठाएं।',
    },
  };

  const scenarioMap = table[scenario] || table.general;
  const match = scenarioMap[lang];
  if (match) return match;
  return scenarioMap['hi-IN'] || 'आपकी कानूनी स्थिति का विश्लेषण किया गया है।';
}

// ========================================================
// Heuristic Indian Legal Action Engine (Covers 10 Categories + Dynamic General)
// ========================================================
export function generateHeuristicActionPlan(text: string, lang: LanguageCode): LegalActionPlan {
  const lower = text.toLowerCase();
  const isMarathi = lang === 'mr-IN' || /आहे|नाही|केले|झाले|पाहिजे|घेतले|उतारा|जमीन|सातबारा|भाडे/i.test(text);

  // 1. Traffic Challan, E-Challan, Motor Vehicle Penalty & Driving License
  const isTraffic =
    lower.includes('challan') ||
    text.includes('चालान') ||
    text.includes('चलान') ||
    lower.includes('traffic') ||
    text.includes('ट्रैफिक') ||
    text.includes('ट्रॅफिक') ||
    lower.includes('rto') ||
    text.includes('जुर्माना') ||
    text.includes('दंड') ||
    lower.includes('license') ||
    lower.includes('licence') ||
    text.includes('लाइसेंस') ||
    text.includes('परवाना') ||
    lower.includes('vehicle') ||
    text.includes('गाड़ी') ||
    text.includes('गाडी') ||
    text.includes('वाहन') ||
    lower.includes('speeding') ||
    lower.includes('helmet') ||
    text.includes('हेलमेट') ||
    text.includes('सिग्नल') ||
    lower.includes('signal') ||
    lower.includes('seatbelt') ||
    text.includes('सीटबेल्ट');

  if (isTraffic) {
    return {
      topic: 'Traffic e-Challan Settlement, Verification & Virtual Court Remedy',
      category: 'Traffic & Motor Vehicle Law',
      statutoryAct: 'The Motor Vehicles Act, 1988 (Sections 177, 183, 184, 194, 206) & Central Motor Vehicles Rules, 1989',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'A traffic challan is an official statutory notice issued under the Motor Vehicles Act for an alleged traffic violation. You have the right to either pay the compounding fine online through the official Parivahan e-Challan portal or contest it before a Virtual Court or Traffic Magistrate if wrongfully issued.',
      plainExplanationLocal: getIndicExplanation('traffic', lang),
      legalRights: [
        'Right to Electronic Evidence: Under Section 136A of the Motor Vehicles Act, automated camera challans must be backed by clear photographic/video proof of the alleged violation.',
        'Right to Contest in Virtual Court: Police cannot force immediate cash payment; you have the legal right to dispute wrongful challans before a Traffic Magistrate (vcourts.gov.in).',
        'Right to Retain Vehicle Custody: Minor traffic violations cannot result in vehicle impoundment unless specifically covered under Section 206 (e.g. driving without registration, dangerous driving, or intoxication).',
      ],
      urgencyClock: {
        level: 'high',
        deadlineText: '60 Days before automatic transfer to Virtual Court',
        warning:
          'Unpaid challans beyond 60 days are transferred to the Virtual Court, leading to RC blacklisting, PUC blocks, and denial of vehicle fitness renewal.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Verify Challan on Parivahan Government Portal',
          description:
            'Visit the official portal (echallan.parivahan.gov.in) or state traffic police portal. Enter your Vehicle Number, Chassis Number (last 5 digits), or Challan Number to verify violation details and fine amount.',
          timeframe: 'Day 1',
          category: 'urgent',
        },
        {
          stepNumber: 2,
          title: 'Inspect Camera Photographic Proof',
          description:
            'Check the automated camera picture or interceptor record. Verify whether the license plate, vehicle make, location, and timestamp match your actual vehicle.',
          timeframe: 'Day 1 - 3',
          category: 'evidence',
        },
        {
          stepNumber: 3,
          title: 'Pay Compounding Fine or Contest in Virtual Court',
          description:
            'If the violation is genuine, pay online via Parivahan payment gateway. If wrongful (fake number plate clone, incorrect red-light trigger), choose "Contest / Refer to Court" on vcourts.gov.in.',
          timeframe: 'Day 3 - 7',
          category: 'notice',
        },
        {
          stepNumber: 4,
          title: 'Download Payment Receipt & Clear Vahan Blacklist Flag',
          description:
            'Download the digitally signed payment discharge receipt. Verify that your vehicle status is updated to "Paid / Disposed" on the Vahan/Sarathi portal.',
          timeframe: 'Day 7 - 15',
          category: 'court',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'Is this an automated camera e-Challan or an on-ground physical challan issued by a traffic officer?',
          questionLocal: isMarathi
            ? 'हे कॅमेऱ्याने काढलेले ऑनलाइन ई-चलान आहे की ट्रॅफिक पोलिसांनी जागेवर दिलेले प्रत्यक्ष चलान आहे?'
            : 'क्या यह कैमरे द्वारा काटा गया ऑनलाइन ई-चालान है या पुलिसकर्मी द्वारा मौके पर दिया गया रसीद चालान?',
          whyItMatters: 'Determines whether dispute is filed in Virtual Court or regular Judicial Magistrate Court.',
        },
        {
          id: 'q2',
          questionEnglish: 'Has your Driving License or Vehicle RC been seized or marked for suspension on Vahan?',
          questionLocal: isMarathi
            ? 'तुमचा ड्रायव्हिंग परवाना किंवा गाडीचे आरसी बुक पोलिसांनी जप्त केले आहे का?'
            : 'क्या आपका ड्राइविंग लाइसेंस या गाड़ी की आरसी पुलिस ने जब्त की है या पोर्टल पर ब्लॉक है?',
          whyItMatters: 'Temporary seizure requires issue of Form L.Tem acknowledgement under MVA Section 206.',
        },
      ],
      timelineEvents: [
        {
          id: 't1',
          dateOrStage: 'Violation Detected',
          title: 'Traffic Camera / Officer Detection',
          description: 'Alleged violation recorded under Section 177 / 184 / 194 of Motor Vehicles Act.',
          category: 'incident',
        },
        {
          id: 't2',
          dateOrStage: 'Challan Generated',
          title: 'Notice Uploaded to Parivahan Database',
          description: 'SMS notification and digital record generated with unique 16-digit Challan Number.',
          category: 'notice',
        },
        {
          id: 't3',
          dateOrStage: 'Settlement Window',
          title: 'Online Payment or Virtual Court Hearing',
          description: 'Citizen settles compounding amount or presents defense before Virtual Court Magistrate.',
          category: 'court',
        },
      ],
      documentChecklist: [
        {
          id: 'd1',
          name: 'e-Challan SMS notice copy or printout with Challan Number',
          mandatory: true,
          reason: 'Identifies violation code, location, and statutory fine amount',
        },
        {
          id: 'd2',
          name: 'Vehicle Registration Certificate (RC) & Driving License (DL)',
          mandatory: true,
          reason: 'Required to link payment and clear Vahan blacklisting',
        },
        {
          id: 'd3',
          name: 'Valid Vehicle Motor Insurance Certificate & PUC Certificate',
          mandatory: true,
          reason: 'Mandatory documentation under Sections 146 & 190(2) MVA',
        },
        {
          id: 'd4',
          name: 'Photographic / GPS proof or toll receipts (if contesting mistaken identity)',
          mandatory: false,
          reason: 'Proves vehicle was not present at the alleged violation spot',
        },
      ],
      questionsToAskLawyer: [
        {
          question: 'Can a wrongful camera-based challan be quashed in the Virtual Court or Lok Adalat?',
          questionLocal: isMarathi
            ? 'चुकीचे किंवा गैरसमजुतीने आलेले ई-चलान व्हर्च्युअल कोर्ट किंवा लोकअदालतीमध्ये रद्द करता येते का?'
            : 'क्या गलत या तकनीकी खराबी से कटे कैमरे वाले चालान को वर्चुअल कोर्ट या लोक अदालत में खारिज कराया जा सकता है?',
          reason: 'Virtual courts allow submitting written objections with photographic proof.',
        },
        {
          question: 'Can multiple accumulated challans be compounded at reduced settlement in National Lok Adalat?',
          questionLocal: isMarathi
            ? 'गाडीवर अनेक जुने प्रलंबित चलान असल्यास राष्ट्रीय लोकअदालतीत सवलतीत समझोता करता येतो का?'
            : 'क्या गाड़ी के पुराने पेंडिंग चालानों को राष्ट्रीय लोक अदालत में रियायती दर पर निपटाया जा सकता है?',
          reason: 'Lok Adalat benches across states provide standard concessions on compounding fines.',
        },
      ],
      immediateSteps: {
        dos: [
          'Verify your challan status only on the verified government portal (echallan.parivahan.gov.in).',
          'Download and save the official digitally signed payment discharge receipt immediately after payment.',
        ],
        donts: [
          'Never click on random SMS links or download unverified APK files claiming to be "Challan Payment" (cyber scam).',
          'Do not leave challans unpaid for months, as it blocks insurance claims, PUC renewal, and vehicle resale.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 2. Cheque Dishonour / Sec 138 NI Act
  if (
    lower.includes('cheque') ||
    text.includes('चेक') ||
    lower.includes('bounce') ||
    text.includes('बाउंस') ||
    text.includes('138')
  ) {
    return {
      topic: 'Section 138 Negotiable Instruments Act (Cheque Dishonour)',
      category: 'Banking & Financial Disputes',
      statutoryAct: 'Section 138 to 142, Negotiable Instruments Act, 1881',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'A cheque bounce notice is a formal statutory warning before a criminal complaint can be filed in magistrate court. The law mandates a strict 15-day cure window from the day you received the notice to either pay the amount or reply with legal defenses.',
      plainExplanationLocal: getIndicExplanation('cheque', lang),
      legalRights: [
        'Right to 15-day statutory cure period: No court case can be lodged before these 15 days expire.',
        'Right to contest debt validity: If the cheque was issued for security or without lawful consideration, you have a complete defense under Section 139.',
        'Right to bailable release: Cheque dishonour is a bailable offense with compounding provisions.',
      ],
      urgencyClock: {
        level: 'critical',
        deadlineText: '15 Days strictly from India Post delivery',
        warning:
          'Failure to reply within 15 days allows the complainant to file a criminal complaint before Metropolitan / Judicial Magistrate within 30 days.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Preserve Envelope & Note Delivery Date',
          description:
            'Keep the original postal envelope with the India Post tracking number barcode. The 15-day clock runs strictly from physical delivery, not the date typed on the paper.',
          timeframe: 'Day 1',
          category: 'urgent',
        },
        {
          stepNumber: 2,
          title: 'Collect Bank Statement & Original Receipts',
          description:
            'Obtain your official bank statement showing account balance and the cheque return memo reasons (Funds Insufficient vs Stop Payment).',
          timeframe: 'Day 2 - 4',
          category: 'evidence',
        },
        {
          stepNumber: 3,
          title: 'Send Registered Legal Reply via Advocate',
          description:
            'Engage an advocate to issue a comprehensive reply denying legally enforceable liability and setting up your defense on record.',
          timeframe: 'Before Day 15',
          category: 'notice',
        },
        {
          stepNumber: 4,
          title: 'Prepare for Summons & Bail in Magistrate Court',
          description:
            'If the complainant files a complaint, attend court upon summons with a local surety to secure immediate regular bail.',
          timeframe: 'Post Day 45',
          category: 'court',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'Was this cheque signed as an advance security deposit or for an existing admitted debt?',
          questionLocal: isMarathi
            ? 'हा चेक सुरक्षेपोटी (Security Cheque) म्हणून दिला होता की प्रत्यक्ष देवाणघेवाणीच्या कर्जापोटी दिला होता?'
            : 'क्या यह चेक सिक्योरिटी के तौर पर दिया गया था या किसी वास्तविक बकाया कर्ज के बदले?',
          whyItMatters: 'Security cheques without crystallized debt lack legally enforceable liability under Sec 138.',
        },
        {
          id: 'q2',
          questionEnglish: 'Do you have the bank return memo showing the exact dishonour reason code?',
          questionLocal: isMarathi
            ? 'बँकेने चेक का परत केला याचे कारण दर्शवणारा रिटर्न मेमो तुमच्याकडे आहे का?'
            : 'क्या बैंक द्वारा दिया गया रिटर्न मेमो आपके पास है जिसमें चेक बाउंस का कारण लिखा है?',
          whyItMatters: 'Notice is invalid if dispatched beyond 30 days from bank return memo date.',
        },
      ],
      timelineEvents: [
        {
          id: 't1',
          dateOrStage: 'Cheque Issued',
          title: 'Cheque Handed Over',
          description: 'Cheque delivered to payee in transaction.',
          category: 'incident',
        },
        {
          id: 't2',
          dateOrStage: 'Bank Presentation',
          title: 'Dishonour Memo Generated',
          description: 'Payee bank returned cheque unpaid.',
          category: 'communication',
        },
        {
          id: 't3',
          dateOrStage: 'Notice Received',
          title: 'Statutory 15-Day Clock Commenced',
          description: 'Speed post delivery received by drawer.',
          category: 'notice',
        },
      ],
      documentChecklist: [
        {
          id: 'd1',
          name: 'Original India Post speed post envelope with tracking sticker',
          mandatory: true,
          reason: 'Proves delivery date to count limitation',
        },
        {
          id: 'd2',
          name: 'Copy of 15-day statutory notice received',
          mandatory: true,
          reason: 'Examines validity of claims and demands',
        },
        {
          id: 'd3',
          name: 'Bank Account Passbook / Statements for past 6 months',
          mandatory: true,
          reason: 'Verifies funds and cheque clearance history',
        },
        {
          id: 'd4',
          name: 'Invoices, vouchers or WhatsApp chats proving security nature',
          mandatory: false,
          reason: 'Proves absence of legally enforceable debt',
        },
      ],
      questionsToAskLawyer: [
        {
          question: 'Can we send a legal reply raising the defense of security cheque within the 15 days?',
          questionLocal: isMarathi
            ? 'आपण १५ दिवसांच्या आत हा चेक केवळ सुरक्षेपोटी दिला होता असा कायदेशीर जबाब पाठवू शकतो का?'
            : 'क्या हम 15 दिनों के अंदर यह कानूनी जवाब भेज सकते हैं कि यह केवल सिक्योरिटी चेक था?',
          reason: 'A prompt reply pins down the defense before the complainant drafts their court petition.',
        },
        {
          question: 'Did the complainant serve the notice within 30 days of the bank return memo?',
          questionLocal: isMarathi
            ? 'तक्रारदाराने बँक मेमोच्या तारखेपासून ३० दिवसांच्या आत नोटीस पाठवली आहे का?'
            : 'क्या शिकायतकर्ता ने बैंक मेमो मिलने के 30 दिनों के भीतर ही नोटिस भेजा है?',
          reason: 'If notice was dispatched on day 31, the entire case is barred by limitation.',
        },
      ],
      immediateSteps: {
        dos: [
          'Preserve the postal envelope with the date stamp and tracking barcode safely.',
          'Consult an advocate immediately to draft and dispatch an official reply before Day 15.',
        ],
        donts: [
          'Do not ignore the notice; silence in response creates an adverse inference in court.',
          'Do not sign any fresh blank acknowledgement or compromise letter without counsel review.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 3. Tenancy, Rent Dispute & Landlord Eviction
  if (
    lower.includes('rent') ||
    lower.includes('landlord') ||
    lower.includes('tenant') ||
    text.includes('घरमालक') ||
    text.includes('भाडे') ||
    text.includes('मकान मालिक') ||
    text.includes('किराया')
  ) {
    return {
      topic: 'Tenant Rights & Defense Against Illegal Eviction',
      category: 'Tenancy & Housing Law',
      statutoryAct:
        'Transfer of Property Act, 1882 & State Rent Control Acts (e.g. Maharashtra Rent Control Act, 1999)',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'In India, a landlord cannot physically evict a tenant, lock doors, or cut electricity and water supplies without a formal eviction decree from a competent Rent Court. You have lawful rights under rent control laws against arbitrary dispossession.',
      plainExplanationLocal: getIndicExplanation('tenancy', lang),
      legalRights: [
        'Right against illegal dispossession: Due process of law is mandatory even if the lease term has expired.',
        'Right to essential basic amenities: Cutting water, electricity, or elevator access is an offense under Rent Control Acts.',
        'Right to refund of security deposit: The landlord must account for deposit deductions with legitimate receipts.',
      ],
      urgencyClock: {
        level: 'high',
        deadlineText: '30 Days Notice Period (or as per agreement)',
        warning: 'Failure to respond to eviction notice allows landlord to claim statutory forfeiture.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Secure Registered Agreement & Rent Receipts',
          description:
            'Gather copies of your registered Leave & License agreement, security deposit receipts, and all UPI/bank transfer statements proving on-time rent payment.',
          timeframe: 'Day 1 - 2',
          category: 'evidence',
        },
        {
          stepNumber: 2,
          title: 'Send Formal Reply to Eviction Notice',
          description:
            'Reply through an advocate detailing regular rent compliance, disputing frivolous grounds, and demanding deposit reconciliation.',
          timeframe: 'Within Notice Period',
          category: 'notice',
        },
        {
          stepNumber: 3,
          title: 'File Police NC / Complaint if Amenities Threatened',
          description:
            'If landlord threatens lockouts or cuts electricity, lodge an immediate Non-Cognizable report (NC) with local police.',
          timeframe: 'Immediate upon threat',
          category: 'urgent',
        },
        {
          stepNumber: 4,
          title: 'Approach Competent Authority for Injunction',
          description:
            'If threatened with physical force, file an application before the Competent Rent Authority or Civil Court for protective injunction.',
          timeframe: 'If threat persists',
          category: 'court',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'Is your Leave & License agreement registered with the Sub-Registrar or on notarized stamp paper?',
          questionLocal: isMarathi
            ? 'तुमचा भाडेकरार दुय्यम निबंधक कार्यालयात नोंदणीकृत (Registered) आहे की नोटरी केलेला आहे?'
            : 'क्या आपका रेंट एग्रीमेंट रजिस्टर्ड है या केवल नोटरी वाला स्टांप पेपर है?',
          whyItMatters: 'Under Maharashtra Rent Control Act Section 55, unregistered agreements place legal burden on the landlord.',
        },
        {
          id: 'q2',
          questionEnglish: 'Do you have bank / UPI records showing all rent payments made to the landlord?',
          questionLocal: isMarathi
            ? 'घरमालकाला दरमहा भाडे भरल्याचे बँक किंवा UPI स्टेटमेंट तुमच्याकडे उपलब्ध आहेत का?'
            : 'क्या आपके पास मकान मालिक को हर महीने किराया देने के बैंक या यूपीआई प्रूफ मौजूद हैं?',
          whyItMatters: 'Clear payment history completely demolishes false non-payment allegations.',
        },
      ],
      timelineEvents: [
        { id: 't1', dateOrStage: 'Agreement Start', title: 'Tenancy Commenced', description: 'Premises handed over under agreed terms.', category: 'incident' },
        { id: 't2', dateOrStage: 'Rent Paid Regularly', title: 'Payment Track Record', description: 'Rent paid via digital channels.', category: 'communication' },
        { id: 't3', dateOrStage: 'Notice Received', title: 'Eviction Notice Served', description: 'Landlord requested vacant possession.', category: 'notice' },
      ],
      documentChecklist: [
        { id: 'd1', name: 'Leave & License / Tenancy Agreement (registered or notarized)', mandatory: true, reason: 'Defines lock-in, notice period, and deposit terms' },
        { id: 'd2', name: 'Bank account / UPI statement showing rent transfers', mandatory: true, reason: 'Refutes false non-payment / default claims' },
        { id: 'd3', name: 'Security deposit transfer receipt / acknowledgement', mandatory: true, reason: 'For refund adjustment upon handover' },
        { id: 'd4', name: 'Notice received from landlord or their advocate', mandatory: true, reason: 'To examine legality of grounds cited' },
      ],
      questionsToAskLawyer: [
        {
          question: 'Can the landlord evict me before my contractual lock-in period expires?',
          questionLocal: isMarathi
            ? 'करारामधील लॉक-इन कालावधी संपण्यापूर्वी घरमालक मला घराबाहेर काढू शकतो का?'
            : 'क्या एग्रीमेंट का लॉक-इन पीरियड खत्म होने से पहले मकान मालिक घर खाली करवा सकता है?',
          reason: 'Lock-in periods legally bind both parties against early unilateral termination.',
        },
        {
          question: 'What immediate legal action can we take if the landlord shuts off water or electricity?',
          questionLocal: isMarathi
            ? 'घरमालकाने पाणी किंवा वीज बंद केल्यास आपण तत्काळ कोणती कायदेशीर कारवाई करू शकतो?'
            : 'अगर मकान मालिक बिजली या पानी काट दे तो हम तुरंत कौन सी कानूनी कार्रवाई कर सकते हैं?',
          reason: 'Depriving essential amenities invites criminal prosecution under Section 29 of Rent Control Acts.',
        },
      ],
      immediateSteps: {
        dos: [
          'Continue paying monthly rent directly into the landlord’s bank account with clear reference note.',
          'Keep your rent agreement, ID proofs, and payment receipts safely in cloud and physical folders.',
        ],
        donts: [
          'Do not hand over keys without a signed handover memorandum and deposit refund cheque/transfer.',
          'Do not engage in physical altercations; record video/audio evidence if threatened.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 4. Police Station 41A Notice / Summons / Bail / Criminal
  if (
    lower.includes('police') ||
    text.includes('पुलिस') ||
    lower.includes('41a') ||
    text.includes('गिरफ्तार') ||
    lower.includes('fir') ||
    text.includes('तक्रार') ||
    text.includes('गुन्हा')
  ) {
    return {
      topic: 'Section 41A CrPC / 35(3) BNSS Police Notice & Safeguards',
      category: 'Criminal Law & Police Powers',
      statutoryAct:
        'Section 41A, Code of Criminal Procedure, 1973 (Now Section 35(3), Bharatiya Nagarik Suraksha Sanhita, 2023)',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'A Section 41A notice is an official legal summons to join an ongoing police investigation. It is NOT an arrest warrant. Under Supreme Court binding guidelines (Arnesh Kumar v. State of Bihar), police cannot arbitrarily arrest you for offenses punishable up to 7 years if you cooperate with the notice.',
      plainExplanationLocal: getIndicExplanation('police', lang),
      legalRights: [
        'Protection against arbitrary arrest: Complying with notice safeguards you from immediate arrest under Arnesh Kumar mandates.',
        'Right to legal counsel: You have the right to consult an advocate before answering interrogations.',
        'Right to formal panchnama: Any mobile, document, or item seized must be recorded in an official seizure memo.',
      ],
      urgencyClock: {
        level: 'critical',
        deadlineText: 'Appear on the date & time stipulated in notice',
        warning:
          'Willful failure to appear gives the Investigating Officer lawful justification to apply to a Magistrate for arrest warrant.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Examine Notice Details & FIR Number',
          description:
            'Read the notice carefully to note the Police Station, Investigating Officer name, Crime/FIR Number, and sections alleged.',
          timeframe: 'Immediate',
          category: 'urgent',
        },
        {
          stepNumber: 2,
          title: 'Consult a Criminal Defense Advocate',
          description:
            'Show the notice to an advocate to evaluate if the offenses are bailable or non-bailable, and prepare a written statement.',
          timeframe: 'Day 1 - 2',
          category: 'notice',
        },
        {
          stepNumber: 3,
          title: 'Consider Anticipatory Bail (Sec 438 CrPC / 482 BNSS)',
          description:
            'If serious non-bailable sections are implicated, file an urgent Anticipatory Bail petition before the Sessions Court.',
          timeframe: 'Prior to attendance',
          category: 'court',
        },
        {
          stepNumber: 4,
          title: 'Attend Police Station with Written Compliance',
          description:
            'Attend the station, submit an acknowledgement copy of appearance, and record your statement calmly.',
          timeframe: 'On Scheduled Date',
          category: 'notice',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'What are the specific IPC / BNS sections mentioned in the notice?',
          questionLocal: isMarathi
            ? 'नोटीसमध्ये भारतीय न्याय संहिता किंवा IPC ची कोणती कलमे नमूद केलेली आहेत?'
            : 'नोटिस में आईपीसी (IPC) या बीएनएस की कौन-कौन सी धाराएं लिखी हुई हैं?',
          whyItMatters: 'Determines whether the alleged offense is bailable, cognizable, or warrants anticipatory bail.',
        },
      ],
      timelineEvents: [
        { id: 't1', dateOrStage: 'FIR Registered', title: 'Crime Registered at PS', description: 'First Information Report lodged by complainant.', category: 'incident' },
        { id: 't2', dateOrStage: 'Notice Dispatched', title: 'Section 41A Notice Served', description: 'Investigating Officer summoned citizen to join inquiry.', category: 'notice' },
        { id: 't3', dateOrStage: 'Date of Appearance', title: 'Attendance & Statement', description: 'Citizen complies with notice.', category: 'court' },
      ],
      documentChecklist: [
        { id: 'd1', name: 'Original 41A Notice received from Police', mandatory: true, reason: 'To examine sections, IO contact, and summons timeline' },
        { id: 'd2', name: 'Government Photo ID Proof (Aadhaar & PAN card copies)', mandatory: true, reason: 'For verification of identity during statement' },
      ],
      questionsToAskLawyer: [
        {
          question: 'Do the sections in this notice require filing an Anticipatory Bail petition before visiting the station?',
          questionLocal: isMarathi
            ? 'पोलीस ठाण्यात जाण्यापूर्वी आपण सत्र न्यायालयात अटकपूर्व जामीन (Anticipatory Bail) दाखल करावा का?'
            : 'क्या पुलिस थाने जाने से पहले हमें अग्रिम जमानत (Anticipatory Bail) की अर्जी लगानी चाहिए?',
          reason: 'Protects the citizen from sudden detention if non-bailable sections are added.',
        },
      ],
      immediateSteps: {
        dos: [
          'Take clear photocopies of the notice and preserve all communication proofs.',
          'Attend on the scheduled date accompanied by or after briefing your advocate.',
        ],
        donts: [
          'Never evade or ignore a Section 41A notice; non-appearance empowers police to arrest.',
          'Never sign blank papers or confessional memos inside the police station.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 5. Cyber Fraud / Financial UPI / Bank Scam
  if (
    lower.includes('cyber') ||
    lower.includes('otp') ||
    lower.includes('fraud') ||
    text.includes('फसवणूक') ||
    text.includes('धोखाधड़ी') ||
    text.includes('हैक') ||
    (lower.includes('bank') && lower.includes('debit'))
  ) {
    return {
      topic: 'Cyber Financial Fraud & Unauthorized Banking Transaction Relief',
      category: 'Cyber Crime & Banking Regulations',
      statutoryAct:
        'RBI Master Directions on Customer Protection (Zero Liability), 2017 & Information Technology Act, 2000',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'If money was stolen from your bank account through phishing, unauthorized OTP, or cyber fraud, RBI circulars provide Zero Liability protection if you report the fraud within 3 days. Immediate action to freeze the beneficiary wallet or account is vital.',
      plainExplanationLocal: getIndicExplanation('cyber', lang),
      legalRights: [
        'Right to Zero Liability under RBI circular: If reported within 3 days of unauthorized debit, the bank must reverse the amount within 10 working days.',
        'Right to transaction freeze: National Cyber Crime Reporting Portal (1930) can freeze funds in the fraudster’s bank account.',
        'Right to approach Banking Ombudsman (RBI CMS) if the bank refuses to accept complaint.',
      ],
      urgencyClock: {
        level: 'critical',
        deadlineText: 'First 2-4 Hours (Golden Hour) / 72 Hours for Zero Liability',
        warning:
          'Delaying beyond 3 days increases customer liability and allows fraudsters to withdraw funds through ATMs.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Dial 1930 Cyber Crime Helpline Immediately',
          description:
            'Call national cyber fraud helpline 1930 immediately to freeze the transaction in the banking pipeline, and register on cybercrime.gov.in.',
          timeframe: 'Immediate (Golden Hour)',
          category: 'urgent',
        },
        {
          stepNumber: 2,
          title: 'Block Cards, UPI & Lodge Written Dispute with Bank',
          description:
            'Freeze your netbanking, UPI, and debit cards. Submit a formal written dispute letter to the home bank branch with transaction IDs.',
          timeframe: 'Within 24 Hours',
          category: 'notice',
        },
        {
          stepNumber: 3,
          title: 'Obtain Cyber Crime Acknowledgment & FIR',
          description:
            'Download the official National Cyber Crime Reporting Portal acknowledgement slip bearing the 14-digit Complaint Number.',
          timeframe: 'Day 2',
          category: 'evidence',
        },
        {
          stepNumber: 4,
          title: 'Escalate to RBI Ombudsman if Unresolved in 30 Days',
          description:
            'If the bank fails to credit shadow balance or rejects the claim, file an online complaint on the RBI CMS Ombudsman portal.',
          timeframe: 'Day 30',
          category: 'court',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'Did you share an OTP or click on any remote access screen-sharing link (AnyDesk/TeamViewer)?',
          questionLocal: isMarathi
            ? 'तुम्ही कोणाला OTP सांगितला होता किंवा मोबाईलवर ॲप डाऊनलोड केले होते का?'
            : 'क्या आपने किसी के साथ ओटीपी शेयर किया था या कोई स्क्रीन शेयरिंग ऐप डाउनलोड किया था?',
          whyItMatters: 'Crucial for establishing whether negligence applies under RBI limited liability clauses.',
        },
      ],
      timelineEvents: [
        { id: 't1', dateOrStage: 'Fraud Incident', title: 'Unauthorized Debit', description: 'Funds deducted via fraudulent transfer.', category: 'incident' },
        { id: 't2', dateOrStage: 'Within 2 Hours', title: '1930 Helpline Alert', description: 'Transaction alerted for beneficiary freeze.', category: 'communication' },
        { id: 't3', dateOrStage: 'Within 72 Hours', title: 'Formal Bank Dispute Lodged', description: 'Written zero liability claim filed with bank.', category: 'notice' },
      ],
      documentChecklist: [
        { id: 'd1', name: 'Bank Account Statement highlighting unauthorized debits', mandatory: true, reason: 'Shows transaction reference UTR and timestamps' },
        { id: 'd2', name: 'Cyber Crime Complaint Acknowledgement (cybercrime.gov.in)', mandatory: true, reason: 'Statutory prerequisite for bank dispute claim' },
      ],
      questionsToAskLawyer: [
        {
          question: 'How do we invoke RBI Master Directions for Zero Liability against the bank?',
          questionLocal: isMarathi
            ? 'बँकेकडून शून्य जबाबदारीच्या आरबीआय नियमांनुसार परतावा कसा मिळवायचा?'
            : 'बैंक के खिलाफ आरबीआई के जीरो लायबिलिटी नियमों को कैसे लागू करवाएं?',
          reason: 'Holds the bank responsible if unauthorized debit occurred without client fault.',
        },
      ],
      immediateSteps: {
        dos: [
          'Call 1930 immediately with account numbers, transaction IDs, and exact timestamps.',
          'Submit a physical written letter to your bank branch and obtain a stamped receiving copy.',
        ],
        donts: [
          'Do not call customer care numbers found on random Google search results (often fake).',
          'Do not delete fraudulent SMS, WhatsApp chats, or call records from your phone.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 6. Land / Property Dispute (ONLY when land / boundary / property is explicitly mentioned)
  const isLand =
    lower.includes('land') ||
    text.includes('जमीन') ||
    text.includes('प्लॉट') ||
    lower.includes('plot') ||
    text.includes('सातबारा') ||
    text.includes('7/12') ||
    text.includes('उतारा') ||
    text.includes('खसरा') ||
    text.includes('खतौनी') ||
    text.includes('कब्जा') ||
    text.includes('ताबा') ||
    text.includes('अतिक्रमण') ||
    lower.includes('encroachment') ||
    lower.includes('trespass') ||
    lower.includes('mojani') ||
    text.includes('मोजणी');

  if (isLand) {
    return {
      topic: 'Property Dispute & Protection of Lawful Possession (Order 39 CPC)',
      category: 'Civil & Real Estate Law',
      statutoryAct: 'Code of Civil Procedure, 1908 (Order 39 Rules 1 & 2) & Specific Relief Act, 1963',
      userSpeechOriginal: text,
      userSpeechEnglish: text,
      plainExplanation:
        'In Indian property and land matters, physical lawful possession supported by government revenue entries (such as 7/12 extract or Property Card) is paramount. If someone attempts illegal trespass or forceful demolition, your urgent legal remedy is a Civil Suit for Temporary Injunction (Stay Order) before the Civil Court.',
      plainExplanationLocal: getIndicExplanation('land', lang),
      legalRights: [
        'Right to peaceful lawful possession: No person can be dispossessed without due process of law.',
        'Right to urgent temporary injunction (Stay Order) under Order 39 Rules 1 and 2 CPC.',
        'Right to appointment of a Court Commissioner for physical spot panchnama to record damage.',
      ],
      urgencyClock: {
        level: 'high',
        deadlineText: 'Immediate (within days before status quo is altered)',
        warning:
          'If the encroacher creates permanent construction or changes boundaries on ground, obtaining a status-quo stay becomes significantly harder.',
      },
      roadmap: [
        {
          stepNumber: 1,
          title: 'Gather Latest Revenue Extracts & Demarcation Maps',
          description:
            'Download the latest digitally signed 7/12 extract, Ferfar Patra (Mutation Entries), and TILR Cadastral Mojani map demarcating the exact land survey boundary.',
          timeframe: 'Day 1 - 2',
          category: 'evidence',
        },
        {
          stepNumber: 2,
          title: 'Photograph & Video-Document On-Ground Trespass',
          description:
            'Take clear time-stamped photographs and video recordings showing fence damage, machinery, or boundary pillars.',
          timeframe: 'Immediate',
          category: 'urgent',
        },
        {
          stepNumber: 3,
          title: 'Lodge Police Station NC for Breach of Peace',
          description:
            'File an immediate written report at the local police station documenting threatened breach of peace and illegal trespass.',
          timeframe: 'Day 2',
          category: 'notice',
        },
        {
          stepNumber: 4,
          title: 'File Civil Suit for Permanent & Temporary Injunction',
          description:
            'File a Special/Regular Civil Suit before the Civil Judge Senior/Junior Division and pray for an ex-parte ad-interim injunction.',
          timeframe: 'Day 3 - 5',
          category: 'court',
        },
      ],
      followUpQuestions: [
        {
          id: 'q1',
          questionEnglish: 'Is your name officially entered in the latest 7/12 (Satbara) or Property Card as an owner/possessor?',
          questionLocal: isMarathi
            ? '७/१२ (सातबारा) उताऱ्यावर किंवा मालमत्ता पत्रकावर तुमचे नाव मालक/भोगवटादार म्हणून नोंदलेले आहे का?'
            : 'क्या 7/12 खतौनी या प्रॉपर्टी कार्ड पर आपका नाम बतौर मालिक/कब्जेदार दर्ज है?',
          whyItMatters: 'Revenue entries create a legal presumption of lawful possession under state land revenue codes.',
        },
      ],
      timelineEvents: [
        { id: 't1', dateOrStage: 'Historical Devolution', title: 'Title & Ancestral Record', description: 'Land registered in family revenue records.', category: 'incident' },
        { id: 't2', dateOrStage: 'Recent Encroachment', title: 'Boundary Dispute / Trespass', description: 'Opposite party attempted unlawful entry.', category: 'communication' },
        { id: 't3', dateOrStage: 'Current Stage', title: 'Injunction Suit Preparation', description: 'Civil court suit initiated under Order 39 CPC.', category: 'court' },
      ],
      documentChecklist: [
        { id: 'd1', name: 'Latest digitally signed 7/12 Extract / Property Card', mandatory: true, reason: 'Prima facie evidence of title and cultivation' },
        { id: 'd2', name: 'Ferfar Patra (Mutation Entries Index) from Tahsil', mandatory: true, reason: 'Proves clean chain of title inheritance' },
        { id: 'd3', name: 'Cadastral Mojani Map (TILR Boundary Demarcation)', mandatory: true, reason: 'Proves exact geographical survey boundaries' },
      ],
      questionsToAskLawyer: [
        {
          question: 'Can we apply for an urgent ad-interim ex-parte injunction on the day of suit filing itself?',
          questionLocal: isMarathi
            ? 'दावा दाखल केल्याच्या पहिल्याच दिवशी आपल्याला कोर्टातून तातडीचा तात्पुरता मनाई हुकूम मिळू शकतो का?'
            : 'क्या वाद दायर करने के पहले ही दिन हमें कोर्ट से अंतरिम स्टे आर्डर मिल सकता है?',
          reason: 'Prevents the encroacher from completing construction while summons are served.',
        },
      ],
      immediateSteps: {
        dos: [
          'Take clear date and time stamped photographs from multiple angles of the disputed boundary.',
          'Collect your land title documents from the revenue office or online portal (Mahabhulekh / Bhulekh).',
        ],
        donts: [
          'Do not take the law into your own hands; avoid physical violence which can lead to counter FIRs.',
          'Do not allow the opposite party to pour concrete or erect permanent fences without legal protest.',
        ],
      },
      disclaimer: getStandardDisclaimer(),
      providerUsed: 'built-in-legal-engine',
    };
  }

  // 7. General Citizen Grievance & Dispute Action Plan (NEVER assume land/property if unstated!)
  return {
    topic: `Legal Rights, Verification & Action Roadmap (${text.slice(0, 45)}...)`,
    category: 'Citizen Legal Rights & Dispute Resolution',
    statutoryAct: 'Relevant Indian Substantive & Procedural Laws (Limitation Act, 1963 & CPC/CrPC)',
    userSpeechOriginal: text,
    userSpeechEnglish: text,
    plainExplanation: `Based on your stated concern ("${text}"), Indian law entitles you to due process, protection of legitimate interests, and access to legal grievance mechanisms. Your immediate priority is to verify official records, preserve corroborative communications, and issue formal representation before limitation expires.`,
    plainExplanationLocal: isMarathi
      ? `तुमच्या नमूद केलेल्या समस्येनुसार ("${text}"), कायद्यानुसार योग्य प्रक्रिया आणि दाद मागण्याचा तुम्हाला पूर्ण हक्क आहे. प्रथम सर्व अधिकृत कागदपत्रे आणि पुरावे गोळा करून रीतसर कायदेशीर नोटीस किंवा तक्रार नोंदवणे आवश्यक आहे.`
      : `आपके बताए अनुसार ("${text}"), भारतीय कानून के अंतर्गत आपको अपने अधिकारों की रक्षा करने और उचित मंच पर अपनी बात रखने का पूरा अधिकार है। सबसे पहले सभी संबंधित दस्तावेज व संचार सुरक्षित रखें और औपचारिक रूप से कदम उठाएं।`,
    legalRights: [
      'Right to natural justice: No administrative or legal action can be finalized against you without giving you a fair opportunity to be heard.',
      'Right to inspection of records and evidence under applicable procedural laws.',
      'Right to seek statutory remedy, mediation, or approaching an ombudsman/tribunal/court within limitation.',
    ],
    urgencyClock: {
      level: 'medium',
      deadlineText: 'Within 30 to 90 Days from date of cause of action',
      warning:
        'The Limitation Act, 1963 sets strict deadlines for issuing notices and filing claims; delaying without justification may bar legal remedies.',
    },
    roadmap: [
      {
        stepNumber: 1,
        title: 'Preserve Written Records & Communications',
        description:
          'Gather all physical notices, emails, SMS, WhatsApp conversations, invoices, and transaction slips related to this issue.',
        timeframe: 'Day 1 - 3',
        category: 'evidence',
      },
      {
        stepNumber: 2,
        title: 'Verify Status on Official Departmental / Authority Portal',
        description:
          'If this involves a government department, bank, or company, verify the exact reference number and claims on their official portal.',
        timeframe: 'Day 3 - 5',
        category: 'urgent',
      },
      {
        stepNumber: 3,
        title: 'Issue Formal Legal Notice or Written Representation',
        description:
          'Draft and dispatch a registered written representation or legal notice through an advocate to place your position on formal record.',
        timeframe: 'Day 7 - 14',
        category: 'notice',
      },
      {
        stepNumber: 4,
        title: 'Approach Appropriate Forum / Ombudsman / Court',
        description:
          'If the other party fails to resolve or respond, approach the designated statutory authority, Lok Adalat, or judicial court.',
        timeframe: 'Day 15 - 30',
        category: 'court',
      },
    ],
    followUpQuestions: [
      {
        id: 'q1',
        questionEnglish: 'Do you have written documentation or transaction receipts regarding this dispute?',
        questionLocal: isMarathi
          ? 'या प्रकरणाशी संबंधित लेखी कागदपत्रे, करार किंवा व्यवहाराच्या पावत्या तुमच्याकडे उपलब्ध आहेत का?'
          : 'क्या आपके पास इस मामले से जुड़े कोई लिखित दस्तावेज, रसीदें या पत्राचार मौजूद हैं?',
        whyItMatters: 'Documentary evidence forms the foundation of all legal remedies under Indian Evidence Act.',
      },
      {
        id: 'q2',
        questionEnglish: 'Has any official statutory notice or deadline been communicated to you?',
        questionLocal: isMarathi
          ? 'समोरच्या पक्षाकडून किंवा कोणत्याही सरकारी प्राधिकरणाकडून कोणतीही अधिकृत नोटीस मिळाली आहे का?'
          : 'क्या सामने वाले पक्ष या किसी सरकारी विभाग द्वारा कोई आधिकारिक नोटिस या समय सीमा दी गई है?',
        whyItMatters: 'Defines the running of the statutory limitation period.',
      },
    ],
    timelineEvents: [
      {
        id: 't1',
        dateOrStage: 'Cause of Action',
        title: 'Issue / Grievance Emerged',
        description: 'The primary event or dispute arose.',
        category: 'incident',
      },
      {
        id: 't2',
        dateOrStage: 'Current Stage',
        title: 'Facts & Rights Assessment',
        description: 'Citizen reviews actionable legal options and prepares strategy.',
        category: 'communication',
      },
      {
        id: 't3',
        dateOrStage: 'Next Milestone',
        title: 'Formal Representation & Resolution',
        description: 'Legal representation issued or matter filed before appropriate authority.',
        category: 'notice',
      },
    ],
    documentChecklist: [
      {
        id: 'd1',
        name: 'Government Photo ID Proof (Aadhaar / PAN card copies)',
        mandatory: true,
        reason: 'Required for verification of identity in legal correspondence',
      },
      {
        id: 'd2',
        name: 'Primary contract, notice, or transaction receipts related to the grievance',
        mandatory: true,
        reason: 'Forms prima facie documentary evidence of legal standing',
      },
      {
        id: 'd3',
        name: 'Call recordings, emails, or written letters exchanged',
        mandatory: false,
        reason: 'Corroborates sequence of events and attempts to resolve amicably',
      },
    ],
    questionsToAskLawyer: [
      {
        question: 'Which specific forum or court holds territorial and subject-matter jurisdiction for this matter?',
        questionLocal: isMarathi
          ? 'या प्रकरणासाठी योग्य न्यायालय किंवा प्राधिकरण कोणते आहे?'
          : 'इस मामले की सुनवाई के लिए सही अदालत, प्राधिकरण या उपभोक्ता फोरम कौन सा है?',
        reason: 'Prevents filing before wrong forum which causes procedural delays.',
      },
      {
        question: 'What is the applicable statutory limitation period within which we must initiate legal action?',
        questionLocal: isMarathi
          ? 'कायद्यानुसार दावा किंवा नोटीस पाठवण्यासाठी शेवटची मुदत किती आहे?'
          : 'कानून के अनुसार नोटिस भेजने या कोर्ट जाने की आखिरी मियाद (limitation) क्या है?',
        reason: 'Ensures claims do not get time-barred under the Limitation Act.',
      },
    ],
    immediateSteps: {
      dos: [
        'Collect and preserve all paper and digital records in chronological order.',
        'Consult an advocate to issue a formal written notice before taking aggressive steps.',
      ],
      donts: [
        'Do not sign any blank documents, informal settlements, or waivers under pressure.',
        'Do not miss limitation deadlines; prompt legal notice preserves your rights.',
      ],
    },
    disclaimer: getStandardDisclaimer(),
    providerUsed: 'built-in-legal-engine',
  };
}

function getStandardDisclaimer(): string {
  return 'NyayaPath provides legal literacy, document organization, and action planning under Indian Law. It is not professional legal advice; please consult an enrolled Bar Council advocate for representation in court.';
}
