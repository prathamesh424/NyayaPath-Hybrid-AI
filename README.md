# NyayaPath Hybrid AI (न्यायपथ)
### Voice-First Multilingual Legal Action Platform for India Powered by Firebase AI Logic Hybrid Inference
> **अपनी भाषा में बोलें, कानून सरल समझें (Speak in Your Language, Understand the Law with Hybrid AI)**

Built for the **Google Firebase #BuildHybridAI 2026 Hackathon**.

Licensed under the **Apache 2.0 License**.

---

## ⚖️ Executive Summary

**NyayaPath Hybrid AI** transforms how 900+ million non-English speaking citizens in India access legal rights and navigate critical disputes (land encroachment under Order 39 CPC, Section 138 NI Act cheque dishonour, tenancy evictions, consumer fraud, traffic e-challans, and police summons).

By uniting **Firebase AI Logic Hybrid Inference**, **Chrome Built-in AI (Gemini Nano)**, and **Gnani AI's Indic Voice Stack (Prisma STT + Timbre TTS 48kHz)**, NyayaPath provides:
1. **On-Device Private Intake**: Sensitive legal narrations are processed directly on the citizen's device without cloud round-trips.
2. **Cloud AI Legal Reasoning**: Advanced multi-statute roadmap synthesis and document clause analysis via Firebase Cloud AI (`gemini-2.5-flash`).
3. **Transparent Execution Source**: Every single card, timeline, and brief visibly reports whether it ran `⚡ On-Device` or `☁️ In-Cloud`, with exact latency and reasoning.

---

## 🏗️ Hybrid AI Architecture

```mermaid
flowchart TD
    User([Citizen Voice / Text in 12 Indic Languages]) --> STT[Gnani AI Prisma STT]
    STT --> RawText[Raw Distressed Spoken Statement]
    
    RawText --> Router{Firebase AI Logic Hybrid Router\nInferenceMode: PREFER_ON_DEVICE}
    
    subgraph OnDevice["⚡ On-Device AI (Chrome Built-in AI / Gemini Nano)"]
        Router -->|Supported Browser & Intake Task| Nano[Local Gemini Nano Execution]
        Nano --> IntakeResult[Category, Confirmed Facts, Entities & Follow-Up Question]
    end
    
    IntakeResult --> ReviewStep[Citizen Fact Review & Clarification Interface]
    ReviewStep --> ConsentCheck{Cloud Consent Granted?}
    
    subgraph CloudAI["☁️ Firebase Cloud AI (Gemini Flash)"]
        ConsentCheck -->|Yes + Deep Analysis| CloudModel[Firebase AI Logic Cloud Backend\nModel: gemini-2.5-flash]
        Router -->|Unsupported Device / Notice Upload| CloudModel
        CloudModel --> StatutoryPlan[Statutory Action Roadmap, Evidence Checklist & Case Brief]
    end
    
    ConsentCheck -->|Local Only Mode| LocalHeuristic[On-Device Rule Reasoner]
    LocalHeuristic --> StatutoryPlan
    
    StatutoryPlan --> Badge[Live InferenceSourceBadge\nReports on_device vs in_cloud + Latency]
    StatutoryPlan --> TTS[Gnani AI Timbre TTS 48kHz Voice Synthesis]
    TTS --> VoiceOut([Spoken Legal Brief in Citizen Mother Tongue])
    
    StatutoryPlan --> Firestore[(Cloud Firestore\nConsent-Based Case Vault)]
```

---

## 🚀 Core Features

### 1. Hybrid Inference Engine (`firebase/ai`)
- **`InferenceMode.PREFER_ON_DEVICE`**: Prioritizes local execution using Chrome's Prompt API / Gemini Nano when supported.
- **Automated Graceful Fallback**: Automatically switches to Firebase Cloud AI (`gemini-2.5-flash`) when running on mobile, non-flagged desktop browsers, or when processing dense legal documents.
- **Live Capability Probing**: Probes `window.ai.languageModel` at runtime to detect model availability (`readily`, `after-download`, or `unavailable`).
- **Real Metadata Attribution**: Inspects `result.response.inferenceSource` to display true execution location (`on_device` vs `in_cloud`) without simulation.

### 2. On-Device Fact Extraction & Citizen Review
- Short legal intake narratives run on-device.
- Identifies confirmed facts, dates, opposing parties, and the single most critical follow-up question.
- Gives the citizen an interactive review step to verify and edit facts before initiating deep statutory reasoning.

### 3. Voice-First Indic Accessibility
- **Speech-to-Text**: Powered by **Gnani AI Prisma v3.0**, capturing colloquial Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Bengali, Punjabi, Malayalam, Odia, and Hinglish.
- **Text-to-Speech**: Powered by **Gnani AI Timbre v3.0 at 48kHz**, offering natural male and female voices (Shivani, Kalpana, Lakshmi, Avinash, Devansh, Shubham, Prakash, Yashraj) with 1x to 2x speed adjustment.

### 4. Notice & Contract Guardian (`/notices`)
- Analyzes statutory notices, lease agreements, employment bonds, and loan paperwork.
- Employs Firebase Cloud AI to parse dense clauses, red flags, hidden traps, and statutory deadlines.

### 5. Visible Hybrid AI Dashboard & Badges
- **Hybrid AI Dashboard**: Controls execution strategy (`⚡ Hybrid Prefer On-Device`, `🔒 Strict Local Only`, `☁️ Cloud Only`).
- **InferenceSourceBadge**: Shows latency, model name, and routing reason on every response card.

---

## 🔥 Firebase Services Integrated

| Firebase Service | Implementation Details |
|---|---|
| **Firebase AI Logic (`firebase/ai`)** | Real hybrid inference combining on-device Gemini Nano and cloud `gemini-2.5-flash` with `InferenceMode.PREFER_ON_DEVICE`. |
| **Firebase App Check (`firebase/app-check`)** | Token-based API security protecting client endpoints and cloud reasoning against unauthorized traffic. |
| **Firebase Remote Config (`firebase/remote-config`)** | Dynamic remote management for inference modes, default cloud models, and feature rollout flags. |
| **Cloud Firestore (`firebase/firestore`)** | Opt-in, consent-controlled case history storage. Only persists case records when explicit user consent is granted. |
| **Firebase Authentication (`firebase/auth`)** | Anonymous authentication supporting immediate, friction-free citizen onboarding. |

---

## 🛡️ Privacy & User Control

1. **Local-First Processing**: Sensitive initial facts and classifications are computed on-device.
2. **Explicit Cloud Consent**: Case information is only sent to cloud models if the citizen explicitly opts in via the Privacy & Consent control.
3. **Client-Side Redaction**: Citizen names, phone numbers, and identifying details can be reviewed and edited prior to cloud transmission.
4. **Zero API Key Leakage**: Client code relies on safe `NEXT_PUBLIC_FIREBASE_*` configuration, with App Check enforcing domain legitimacy.

---

## 🧪 Demonstration Scenario for Hackathon Judges

### Scenario A: On-Device Fact Extraction (Chrome 139+ with Prompt API)
1. Open the application at `http://localhost:3000/`.
2. Inspect the **Firebase AI Logic Dashboard** at the top; notice the green status badge: `🟢 Chrome Prompt API Detected`.
3. Speak or select a scenario (e.g. *"Tenant Eviction Threat"*).
4. **Result:** The **On-Device Fact Extraction** card appears instantly with an `⚡ On-Device AI (Gemini Nano)` badge and ~15-30ms latency. Notice that confirmed facts and key parties are extracted locally.

### Scenario B: Hybrid Cloud Fallback (Standard Browser / Deep Statutory Reasoning)
1. Review the extracted facts and click **Generate Legal Roadmap & Brief**.
2. **Result:** The system triggers deep multi-statute reasoning. The response card displays `☁️ Cloud AI (Gemini 2.5 Flash)` with latency (~500-900ms), providing a 4-step actionable roadmap, evidence checklist, and lawyer meeting prep kit.
3. Click **Listen Full Brief** to hear the spoken explanation via Gnani Timbre TTS in the chosen Indic language.

### Scenario C: Strict Local Privacy Mode
1. In the **Firebase AI Logic Dashboard**, select **🔒 Strict Local (No Cloud)**.
2. Submit a legal query.
3. **Result:** The application enforces on-device execution, ensuring zero data leaves the client machine.

---

## 💻 Local Setup & Development

### Prerequisites
- Node.js 20+ / 22+
- `pnpm` package manager
- (Optional) Chrome Desktop 139+ with `#prompt-api-for-gemini-nano` enabled for on-device testing.

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/BaatSeBrief.git
cd BaatSeBrief
pnpm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your Firebase credentials from your [Firebase Console](https://console.firebase.google.com):
```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef

# Gnani AI API key (for STT + TTS)
NEXT_PUBLIC_GNANI_API_KEY=vach_...
```

### 3. Run Development Server
```bash
pnpm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
pnpm run build
```

---

## 📜 Open Source License

This project is licensed under the **Apache License, Version 2.0**. See the [LICENSE](LICENSE) file for details.
