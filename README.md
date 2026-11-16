# LegalTalk (लीगलटॉक)
### Voice-First Indian Legal Assistance Platform for Citizens & Advocates
> **अपनी भाषा में बोलें, कानून सरल समझें (Speak in Your Language, Understand the Law Simply)**

Powered by **Gnani AI (Prisma STT & Timbre TTS)**, **Next.js 15, TypeScript, Tailwind CSS**, and **Supabase**.

---

## ⚖️ The Problem We Are Solving

Ordinary Indian citizens, tenants, shop owners, and consumers struggle to understand their legal situations, court summons, and notices:
1. Legal notices are written in dense, archaic legal English.
2. Information in Indian languages (Hindi, Marathi, Gujarati, etc.) is scarce or non-existent.
3. Citizens don't know what immediate actions to take, what deadlines apply, or what questions to ask when meeting a lawyer.
4. Unscrupulous parties exploit this fear to dispossess people or extort settlements.

**LegalTalk transforms this experience through voice:**
Citizens explain their legal situation by voice in their mother tongue ➔ **Gnani Prisma STT** transcribes accurately ➔ AI breaks down the legal situation into plain, jargon-free explanations ➔ **Gnani Timbre TTS** speaks the advice and follow-up questions back in their language ➔ Legal notices are explained with deadlines and do's/don'ts ➔ Actionable lawyer meeting prep kits are generated.

---

## 🌟 Core Features

### 1. Voice-First Legal Assistant (बोलकर समस्या बताएं)
- **Central Voice Interaction:** A prominent, interactive microphone on mobile and desktop.
- **Multilingual Support:** Hindi (हिंदी), Marathi (मराठी), Hinglish, Indian English, Gujarati, Bengali, etc.
- **Gnani AI Prisma v3.0 STT:** Accurately captures colloquial and code-mixed Indian speech.
- **Gnani AI Timbre v3.0 TTS:** Speaks the simplified explanation and follow-up queries aloud in a warm, natural Indian voice.
- **Interactive Breakdown:**
  - *Plain-Language Legal Summary*
  - *Your Statutory Rights & Protections*
  - *Urgency Clock & Deadlines*
  - *Immediate Next Steps*

### 2. Legal Notice & Summons Explainer (कानूनी नोटिस समझें)
- Paste or upload any Indian legal notice (e.g. *Section 138 NI Act Cheque Bounce Notice*, *Tenant Eviction Notice*, *Section 41A CrPC Police Appearance Notice*, *SARFAESI Loan Recall Notice*).
- Instant breakdown:
  - **Who sent it and why?**
  - **What are they demanding?**
  - **Statutory Deadlines** (e.g., *15-day cure period under Section 138*).
  - **What happens if you ignore it?**
  - **What you should do right now vs. what you should NEVER do.**
  - **Voice Narration** via Gnani Timbre so users can listen rather than read complex text.

### 3. Chronological Case Timeline
- Automatically arranges spoken events and notice dates in chronological order.
- Highlights admitted occurrences vs. disputed events.

### 4. Evidence & Document Checklist
- Tells the citizen exactly which documents to find and preserve (e.g., *Postal envelopes with speed post barcodes*, *Leave & license agreements*, *UPI payment receipts*, *7/12 Satbara extract*).

### 5. Lawyer Meeting & Court Hearing Prep Kit (वकील से मिलने की तैयारी)
- Prepares citizens before they spend money at an advocate's chamber:
  - **Top 5-8 sharp questions to ask the lawyer** (with Hindi / Marathi translations).
  - **Document Checklist to carry in their bag**.
  - **Step-by-Step 3-Phase Action Plan** (Days 1-7, Days 8-15, Days 16-30).
  - **Courtroom behavior & hearing conduct tips**.
  - **Fee & billing clarity questions**.

### 6. Seamless Dual-Mode Operation
- **Citizen Mode (LegalTalk Voice Assistant):** User-friendly, voice-first guidance for individuals and clients.
- **Advocate Chamber Mode (Case Briefs & Pleadings Workspace):** For lawyers managing multiple client cases, WhatsApp voice note audio, and downloading court-ready PDF briefs.

### 7. Ethical Compliance & Legal Disclaimer
- Strictly follows legal information vs. legal advice boundaries:
  > *"LegalTalk provides general legal information, document explanation, and procedural guidance in Indian languages. It does not constitute formal advocate-client representation. For court representation, consult a registered Advocate."*

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| **Frontend & Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS (Navy Blue & Amber Legal Theme) |
| **Speech-to-Text (STT)** | Gnani AI Prisma v3.0 REST API (`api.vachana.ai/stt/v3`) |
| **Text-to-Speech (TTS)** | Gnani AI Timbre v3.0 REST API (`api.vachana.ai/api/v1/tts/inference`) |
| **Reasoning & Simplification** | Indian Legal Heuristic Engine + Gemini / OpenAI API |
| **Database & Auth** | Supabase (PostgreSQL with RLS & Profile Triggers) |
| **PDF Generation** | jsPDF (Formal Court Brief Layout) |

---

## ⚡ Quick Start

```powershell
# 1. Install dependencies
pnpm install

# 2. Run local dev server
npx next dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👥 Built for Gnani AI Great Indian AI Internship
Showcases the transformative power of **Gnani AI's Indic Speech Intelligence (Prisma STT & Timbre TTS)** in making legal justice accessible to every Indian citizen.
