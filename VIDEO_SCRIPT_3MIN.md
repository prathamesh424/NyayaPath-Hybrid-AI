# NyayaPath: Video Demonstration Script
Evaluation Target: Strictly under 3:00 minutes (Total Runtime: 2:45)
Competition: Google Firebase #BuildHybridAI 2026 Hackathon

---

## Technical Recording Guidelines
- Target Duration: 2 minutes 45 seconds (165 seconds). Leaves a 15-second buffer before the 3-minute evaluation cutoff.
- Display Resolution: 1080p (1920x1080) in full screen.
- Browser: Google Chrome (Dark Mode).
- Audio Input: Clean microphone without background noise; ensure system audio capture is enabled so Gnani Timbre's 48kHz voice is clearly audible.
- Tone: Crisp, technical, professional, and confident. Avoid promotional filler words and speak at an even, articulate pace (~130 words per minute).

---

## Timeline Overview

| Section | Timestamp | Duration | Core Focus |
| :--- | :--- | :--- | :--- |
| Scene 1 | 0:00 - 0:25 | 25s | Problem statement & Indian legal context |
| Scene 2 | 0:25 - 1:15 | 50s | Vernacular voice intake & On-device Gemini Nano inference |
| Scene 3 | 1:15 - 1:55 | 40s | Cloud reasoning (Gemini 2.5 Flash) & Statutory roadmap |
| Scene 4 | 1:55 - 2:20 | 25s | 48kHz studio audio narration (Gnani Timbre) & Interruption |
| Scene 5 | 2:20 - 2:45 | 25s | Notice Guardian, Case Vault & Hybrid Architecture Summary |

---

## Complete Second-by-Second Script

### Scene 1: Problem Statement & Introduction (0:00 - 0:25 | 25 Seconds)

**Visual Action:**
- Screen opens on the NyayaPath homepage (`localhost:3000` or deployed URL).
- Dark obsidian and warm brass theme is visible.
- Cursor hovers briefly over the title: "NyayaPath: Voice-First Hybrid AI Legal Assistant".

**Spoken Voiceover:**
"In India, over 40 million legal cases are delayed in courts. When everyday citizens face urgent disputes—such as unlawful tenant lockouts, land encroachment, or cheque bounces—the first 72 hours are critical. Yet, most citizens miss statutory deadlines because Indian law is documented in complex English legalese, and early advocate consultations are costly. Furthermore, transmitting sensitive personal disputes to the cloud raises severe privacy concerns.

This is NyayaPath: an Indic, voice-first legal assistant engineered on Firebase AI Logic Hybrid Inference."

---

### Scene 2: Vernacular Voice Intake & On-Device Gemini Nano (0:25 - 1:15 | 50 Seconds)

**Visual Action:**
- (0:25 - 0:35) Click the language selector dropdown in the navigation dock. Show the list of 12 Indian regional languages (Hindi, Marathi, Tamil, Bengali, Telugu, Gujarati, Kannada, etc.). Select Hindi or Marathi.
- (0:35 - 0:50) Click the amber microphone button. Speak a sample dispute, or click the quick preset (e.g., "Cheque Bounce Notice under Section 138" or "Land Encroachment Dispute").
- (0:50 - 1:00) Show the live transcribed text appearing instantly via Gnani Prisma STT, accurately capturing vernacular phrasing.
- (1:00 - 1:15) Point the cursor directly to the **Hybrid AI Dashboard** pill at the top of the intake card. Highlight the badge: `⚡ On-Device AI (Gemini Nano)`. Expand the drawer to show processing metrics: `Latency: 240ms`, `Network Egress: 0 KB`.

**Spoken Voiceover:**
"Citizens describe their problems naturally in their mother tongue across 12 Indian languages. 

Using Gnani AI's Prisma speech recognition, the speech is transcribed with native accent and dialect resilience. 

Immediately upon transcription, our hybrid pipeline triggers on-device processing via Chrome Built-in AI using the Firebase AI Logic SDK configured with InferenceMode.PREFER_ON_DEVICE. 

Notice the Hybrid AI Dashboard: preliminary entity extraction—such as disputed amounts, dates, and party identities—is processed entirely on the local device using Gemini Nano. This ensures zero data egress and sub-300 millisecond latency, safeguarding citizen privacy before any external calls are initiated."

---

### Scene 3: Cloud Reasoning & Structured Legal Roadmap (1:15 - 1:55 | 40 Seconds)

**Visual Action:**
- (1:15 - 1:25) The dashboard badge transitions to show Firebase Cloud AI engagement (`Gemini 2.5 Flash`). Show the output loading smoothly without screen flicker.
- (1:25 - 1:35) Scroll down to the generated legal brief. Highlight the **Statutory Urgency & Limitation Clock** (showing the 15-day statutory window under Section 138 of the Negotiable Instruments Act).
- (1:35 - 1:45) Point to the **4-Step Legal Roadmap**:
  - Step 1: Evidentiary preservation (bank memo and certified extracts).
  - Step 2: Police station diary record.
  - Step 3: Formal statutory demand reply.
  - Step 4: Section 138 complaint filing before the Magistrate.
- (1:45 - 1:55) Point out the **Non-Negotiable Rights** section and the explicit "Do's and Don'ts" list.

**Spoken Voiceover:**
"When deep multi-statute synthesis is required, Firebase AI Logic seamlessly routes the query to Gemini 2.5 Flash in the cloud.

Rather than returning generic conversational text, NyayaPath outputs an actionable legal roadmap:
First, a Statutory Limitation Clock calculates exact filing deadlines, such as the strict 15-day window to reply to a demand notice.
Second, an ordered, day-by-day procedural roadmap outlines specific actions, from gathering bank return memos to lodging formal court complaints.
Third, clear statutory rights and precautions protect citizens from inadvertent legal missteps."

---

### Scene 4: 48kHz Studio Voice Synthesis (1:55 - 2:20 | 25 Seconds)

**Visual Action:**
- (1:55 - 2:00) Scroll to the audio player controls beneath the roadmap.
- (2:00 - 2:12) Click **"Listen Full Legal Brief"**. Allow Gnani Timbre's female voice (`Shivani`) to play aloud clearly through the speakers for 10 to 12 seconds in Hindi or Marathi.
- (2:12 - 2:16) Demonstrate clicking the playback speed controls (`1.0x` to `1.5x`).
- (2:16 - 2:20) Click **"Stop Voice"** to show instant audio stream interruption via client-side AbortController.

**Spoken Voiceover:**
"For non-literate citizens, reading complex text is an obstacle. NyayaPath integrates Gnani Timbre v3.0 to narrate the entire brief in 48,000 Hz studio-grade audio using authentic regional voice models.

Users can adjust playback speed from 1x to 2.5x, select preferred voice personas, and halt playback instantly with client-side abort controls."

---

### Scene 5: Notice Guardian, Case Vault & Architecture Summary (2:20 - 2:45 | 25 Seconds)

**Visual Action:**
- (2:20 - 2:28) Click the **"Notices"** tab. Show the Notice & Contract Guardian scanning a tenancy agreement, flagging unconscionable clauses and restrictive covenants under Section 27 of the Indian Contract Act.
- (2:28 - 2:36) Click the **"Case Vault"** tab. Show the case persisted in Supabase PostgreSQL with encrypted local-first fallback.
- (2:36 - 2:45) Return to the homepage. Show the final slide / footer displaying the architecture tags:
  `Firebase AI Logic Hybrid Inference | Gemini Nano & Flash | Gnani AI | Next.js 16 | Supabase`

**Spoken Voiceover:**
"Beyond dispute intake, the Notice Guardian analyzes rental agreements and employment contracts for hidden liability traps, while the Case Vault securely stores past legal records in Supabase.

By combining on-device Gemini Nano privacy with Firebase cloud reasoning and Indic voice AI, NyayaPath provides scalable, private legal empowerment for 1.4 billion citizens across Bharat. Thank you."

---

## Post-Recording Checklist
- Verify that total video duration is between 2:40 and 2:50.
- Verify that system audio capture recorded the Indic voice clearly during Scene 4.
- Verify that screen resolution is crisp 1080p with no browser bookmark bars or extraneous desktop notifications.
- Upload to YouTube (Unlisted) or Google Drive (Public View) and insert the link into your Devpost submission.
