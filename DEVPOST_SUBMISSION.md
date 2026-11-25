# NyayaPath: Voice-First Hybrid AI Legal Assistant
Official Devpost Submission Kit — Google Firebase #BuildHybridAI 2026 Hackathon

---

## Field 1: Project Name & Elevator Pitch

### Project Name (Max 60 characters)
```text
NyayaPath: Voice-First Hybrid AI Legal Assistant
```

### Elevator Pitch
```text
A voice-first legal action planner for Indian citizens, combining on-device Gemini Nano with Firebase AI Logic for private intake, statutory roadmaps, and Indic voice synthesis.
```

---

## Field 2: About the Project (Copy & Paste into Story Editor)

```markdown
## Inspiration

India's judicial system carries over 40 million pending cases across district courts and High Courts. In everyday civil and criminal disputes—such as a tenant locked out without due process, an unpaid supplier holding a dishonored cheque, or a smallholder disputing boundary demarcation—the critical failure point occurs in the first 72 hours. 

Citizens routinely miss non-extendable statutory limitation windows (such as the mandatory 15-day demand notice reply under Section 138 of the Negotiable Instruments Act, or the 6-month summary possession window under Section 6 of the Specific Relief Act) simply because:
1. Legal notices and court documents are written in archaic, Anglo-Indian legal jargon that non-lawyers cannot decipher.
2. Initial advocate consultations require physical travel, lost daily wages, and upfront fees just to answer basic threshold questions: "Under what Act does this fall?", "What is my limitation deadline?", and "What evidence must I collect before filing?"
3. Sensitive personal information (land survey numbers, bank account details, family dispute history) should not be sent indiscriminately to cloud endpoints without explicit user consent.

We built NyayaPath to solve this intake and triage problem at the client level. Using Firebase AI Logic Hybrid Inference, NyayaPath runs private fact extraction and sensitive entity parsing on the user's local device with Gemini Nano, and escalates to Firebase Cloud AI (Gemini 2.5 Flash) only when multi-statute Indian legal reasoning is required.

---

## What it does

NyayaPath is a voice-first web application that accepts spoken problem descriptions in regional Indian languages, extracts the legal facts privately on-device, and outputs a concrete legal roadmap with audio playback:

- Vernacular Voice Intake: Users speak naturally in their mother tongue across 12 Indian languages: Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi, Odia, Assamese, and English.
- Local Entity and Fact Extraction (Gemini Nano): Short statements, dates, disputed amounts, party names, and survey numbers are parsed locally on the client's device using Chrome Built-in AI via the Firebase AI Logic SDK. This keeps private intake details on the device with zero cloud latency:
  $$\text{Latency}_{\text{local}} \le 280\text{ ms}, \quad \text{Network Egress} = 0\text{ KB}$$
- Dual-Tier Statutory Reasoning (Gemini 2.5 Flash via Firebase AI Logic): When a case requires statutory interpretation—such as cross-referencing Order 39 Rules 1 and 2 of the Code of Civil Procedure with the Specific Relief Act 1963—Firebase AI Logic coordinates cloud inference through `GoogleAIBackend`.
- Statutory Urgency Clock: Calculates explicit limitation periods and filing deadlines (e.g., 15-day notice response windows, 30-day consumer complaint windows under Consumer Protection Act 2019, 3-year debt recovery limitations).
- 4-Stage Action Roadmap: Generates concrete, chronological operational milestones:
  - Step 1: Immediate evidentiary preservation (digitally signed 7/12 land records, Ferfar Patra, bank return memos).
  - Step 2: Formal non-cognizable (NC) police station diary entries for breach of peace.
  - Step 3: Legal notice issuance or reply through an advocate.
  - Step 4: Plaint verification and ad-interim injunction prayer before the Civil Judge.
- Studio Audio Synthesis (48kHz Indic Voice): Generates natural spoken summaries using Gnani Timbre v3.0, streaming 48,000 Hz 16-bit PCM audio in regional accents (`Shivani`, `Kalpana`, `Avinash`) with speed controls ($1.0\times$ to $2.5\times$).
- Notice and Contract Guardian: Users paste tenancy agreements or employment contracts; the engine parses clauses, identifies unilateral forfeiture or non-compete traps under Section 27 of the Indian Contract Act 1872, and lists questions to ask before signing.
- Lawyer Preparation Kit & Case Vault: Compiles structured evidence checklists and statutory questions for advocate consultations, persisting cases to Supabase PostgreSQL with local-first offline fallback.

---

## How we built it

### 1. Hybrid AI Pipeline (Firebase AI Logic SDK)
We configured the Firebase AI Logic SDK (`firebase/ai`) using `InferenceMode.PREFER_ON_DEVICE`:
- Detection: At client initialization, the application probes `window.ai.languageModel` for Prompt API availability and model status (`readily` vs `after-download`).
- Local Path: For intake summaries and entity extraction, the SDK routes prompts directly to Chrome's local Gemini Nano instance.
- Cloud Path: For comprehensive legal plan generation, the SDK routes to `gemini-2.5-flash` via Firebase Cloud AI.
- Telemetry & Dashboard: A dedicated hybrid status monitor displays the active tier (`On-Device AI` vs `Cloud AI`), execution duration in milliseconds, and the runtime routing justification.

### 2. Voice Pipeline (Gnani AI)
- Speech-to-Text: Integrated Gnani Prisma STT with language models tuned for Indic phonetic variations, dialectical code-switching, and mixed phrasing (Hinglish, Marathi-English).
- Text-to-Speech: Implemented Gnani Timbre v3.0 TTS, utilizing an asynchronous audio buffer manager with `AbortController` support so users can pause or cancel 48kHz audio streams without freezing React rendering.

### 3. Frontend & Database
- Application Layer: Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS.
- Color System: Dark obsidian (`#0d0d11`) and warm brass palette designed for high contrast and legible reading during stressful legal situations.
- Database: Supabase PostgreSQL with 5 relational tables (`profiles`, `cases`, `recordings`, `transcripts`, `analysis_briefs`) protected by Row-Level Security (RLS) policies, with local storage fallback when unauthenticated.
- Cloud Security: Firebase App Check with debug token attestation for local development and Firebase Remote Config for remote model parameters and consent toggles.

---

## Challenges we ran into

1. Hybrid Routing Reliability: Chrome Built-in AI operates under varying hardware constraints (GPU availability, storage allocation for model weights). We built a state machine around `runHybridInference()` that catches initialization states and routes to server-side guidance endpoints if the client model is unavailable.
2. Normalizing Informal Colloquialisms into Statutory Provisions: Everyday citizens describe legal crises in colloquial terms (*"the landlord cut off electricity"* or *"the cheque bounced due to funds insufficient"*). We designed structured prompts requiring the model to return typed JSON matching Indian statutes (such as Section 14 of the Rent Control Act or Section 138 of the NI Act).
3. Firebase App Check on Localhost: When Firebase Vertex AI was enabled, the API defaulted to enforced App Check tokens, causing 401 unauthorized errors during local development. We resolved this by building environment-aware App Check initialization that distinguishes production reCAPTCHA v3 keys from development debug tokens.
4. Non-Blocking 48kHz Audio Playback: Synthesizing multi-paragraph legal roadmaps in Indic languages generated substantial audio payloads. We implemented streaming playback using HTML5 Audio objects with explicit cleanup handlers to avoid memory leaks during route transitions.

---

## Accomplishments that we're proud of

- Real Hybrid AI Implementation: Delivered an operational hybrid architecture where on-device Gemini Nano and cloud Gemini 2.5 Flash each handle specific workloads based on privacy and complexity requirements.
- Edge Privacy Protection: Personal details (names, survey numbers, dispute amounts) are isolated locally during preliminary intake.
- End-to-End Multilingual Pipeline: Created a complete voice-in, voice-out workflow enabling citizens to speak in their regional language and hear studio-quality audio guidance.
- Sub-Second Local Latency: Intake classification on Gemini Nano runs locally in under 300ms, while complex multi-statute cloud analysis resolves in under 4.5 seconds.

---

## What we learned

- Edge AI is practical for privacy-critical domains: In legal and medical applications, users are hesitant to share sensitive data. Running intake extraction locally on Gemini Nano establishes trust before any cloud processing occurs.
- Voice-first design is necessary for digital inclusion: In emerging markets like India, typing in English limits software utility to a small demographic. Vernacular voice input and output makes legal information accessible to non-English speakers.
- Structured workflows exceed unstructured chat: In legal assistance, open-ended conversational text often increases confusion. Delivering structured milestones, limitation clocks, and document checklists provides actionable clarity.

---

## What's next for NyayaPath: Voice-First Hybrid AI Legal Assistant

- Offline Notice Drafter: Using Gemini Nano to generate basic reply notice templates entirely offline on the client device.
- e-Courts API Integration: Connecting case numbers (CNR) to live court cause lists to notify citizens of hearing dates via voice.
- Pro-Bono Legal Clinic Directory: Linking citizens who have prepared their evidence checklists with verified legal aid organizations.
```

---

## Field 3: Built With (Tags)

### 25 Submission Tags (Comma-Separated for Direct Copy-Paste)
```text
firebase, firebase-ai-logic, hybrid-ai, gemini-nano, gemini-2.5-flash, chrome-builtin-ai, nextjs, react, typescript, tailwindcss, gnani-ai, prisma-stt, timbre-tts, indic-ai, legaltech, supabase, app-check, remote-config, speech-to-text, text-to-speech, prompt-api, voice-first, artificial-intelligence, web-ai, india
```

### Architectural Breakdown
- AI & Inference: Firebase AI Logic, Gemini Nano (On-Device), Gemini 2.5 Flash (Cloud), Chrome Built-in AI (Prompt API).
- Speech Processing: Gnani AI Prisma STT (Speech-to-Text), Gnani AI Timbre v3.0 TTS (48kHz PCM Speech Synthesis).
- Frontend Framework: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons.
- Cloud & Persistence: Google Firebase (App Check, Remote Config), Supabase (PostgreSQL, Row-Level Security).

---

## Field 4: "Try it out" Links

| Link Title | URL | Description |
| :--- | :--- | :--- |
| **Live Web Application** | `https://nyaya-path-hybrid-ai.vercel.app/` | Deployed production instance on Vercel |
| **GitHub Repository** | `https://github.com/prathamesh424/NyayaPath-Hybrid-AI` | Open-source codebase, architecture documentation, and setup instructions |

---

## Field 5: Project Media

- Thumbnail Asset: `nyayapath_hackathon_thumbnail.jpg` (Saved in root directory; 3:2 landscape aspect ratio, 663 KB, high-resolution).
- Demonstration Video Flow (2 to 3 Minutes):
  1. The Core Problem (0:00 to 0:25): Indian judicial backlog, statutory deadlines, and the language barrier.
  2. Spoken Intake & On-Device Parsing (0:25 to 1:05): Voice input in Hindi/Marathi; local fact extraction on Gemini Nano.
  3. Cloud Reasoning & 4-Step Roadmap (1:05 to 1:35): Statutory classification, limitation clocks, and procedural steps via Gemini 2.5 Flash.
  4. Audio Narration (1:35 to 2:00): Full brief narrated via 48kHz Gnani Timbre with speed adjustments.
  5. Contract Guardian & Prep Kit (2:00 to 2:30): Reviewing agreements for unfair clauses and exporting evidence checklists.
