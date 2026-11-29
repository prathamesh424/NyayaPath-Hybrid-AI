import fitz  # PyMuPDF
import sys

def build_pdf():
    doc = fitz.open()
    W, H = 1000, 562.5  # 16:9 ratio

    # Color Palette (RGB 0.0 - 1.0)
    BG_COLOR = (0.04, 0.047, 0.07)       # Deep obsidian #0a0c12
    CARD_BG = (0.07, 0.08, 0.12)        # Slightly lighter card
    CARD_BORDER = (0.16, 0.18, 0.25)    # Card border
    GOLD = (0.83, 0.69, 0.22)           # Warm brass #d4af37
    WHITE = (0.98, 0.98, 1.0)           # Pure white
    TEXT_LIGHT = (0.80, 0.83, 0.88)     # Soft silver #cbd5e1
    TEXT_MUTED = (0.58, 0.64, 0.72)     # Muted gray #94a3b8
    ACCENT_BLUE = (0.24, 0.51, 0.96)    # Tech blue

    def add_slide_chrome(page, title, category, slide_num):
        # Background
        page.draw_rect(fitz.Rect(0, 0, W, H), color=BG_COLOR, fill=BG_COLOR)
        
        # Subtle top gold bar
        page.draw_line(fitz.Point(60, 68), fitz.Point(W - 60, 68), color=(0.83, 0.69, 0.22), width=1.5)
        
        # Header text
        page.insert_text(fitz.Point(60, 42), "SCALER x WHISPERFLOW BUILD CHALLENGE", fontsize=9, color=GOLD, fontname="helv")
        page.insert_text(fitz.Point(60, 60), title, fontsize=18, color=WHITE, fontname="times-bold")
        
        # Category & slide number
        page.insert_text(fitz.Point(W - 160, 42), category.upper(), fontsize=9, color=TEXT_MUTED, fontname="helv")
        page.insert_text(fitz.Point(W - 100, 60), f"SLIDE {slide_num:02d}/08", fontsize=11, color=GOLD, fontname="helv")
        
        # Bottom divider and footer
        page.draw_line(fitz.Point(60, H - 36), fitz.Point(W - 60, H - 36), color=(0.14, 0.16, 0.22), width=0.8)
        page.insert_text(fitz.Point(60, H - 20), "NyayaPath: Voice-First Legal Action Assistant for Bharat", fontsize=8.5, color=TEXT_MUTED, fontname="helv")
        page.insert_text(fitz.Point(W - 200, H - 20), "Confidential Pitch Deck — 2026", fontsize=8.5, color=TEXT_MUTED, fontname="helv")

    def draw_card(page, rect, border_color=CARD_BORDER, fill_color=CARD_BG):
        page.draw_rect(rect, color=border_color, fill=fill_color, width=1.0)

    # -------------------------------------------------------------
    # SLIDE 1: Title & Overview
    # -------------------------------------------------------------
    p1 = doc.new_page(width=W, height=H)
    p1.draw_rect(fitz.Rect(0, 0, W, H), color=BG_COLOR, fill=BG_COLOR)
    
    # Outer decorative frame
    p1.draw_rect(fitz.Rect(40, 40, W - 40, H - 40), color=(0.16, 0.18, 0.26), width=1.0)
    p1.draw_line(fitz.Point(80, 100), fitz.Point(W - 80, 100), color=GOLD, width=1.5)
    
    p1.insert_text(fitz.Point(80, 85), "SCALER x WHISPERFLOW BUILD CHALLENGE 2026", fontsize=11, color=GOLD, fontname="helv")
    p1.insert_text(fitz.Point(80, 160), "NYAYAPATH", fontsize=42, color=WHITE, fontname="times-bold")
    p1.insert_text(fitz.Point(365, 160), "(न्यायपथ)", fontsize=30, color=GOLD, fontname="helv")
    
    p1.insert_text(fitz.Point(80, 195), "Voice-First Multilingual Legal Action Planning Platform for India", fontsize=16, color=TEXT_LIGHT, fontname="helv")
    
    # Main Executive Summary Card
    draw_card(p1, fitz.Rect(80, 225, W - 80, 410), border_color=(0.28, 0.24, 0.12), fill_color=(0.06, 0.07, 0.10))
    p1.insert_text(fitz.Point(110, 260), "EXECUTIVE PITCH", fontsize=11, color=GOLD, fontname="helv")
    
    summary_text = (
        "NyayaPath transforms natural, informal spoken grievances in regional Indic languages into structured,\n"
        "statutory action roadmaps within seconds.\n\n"
        "By pioneering a Dual-Tier Hybrid AI Architecture—combining on-device Gemini Nano (Chrome Built-in AI)\n"
        "for zero-egress citizen privacy and low-latency intake with Firebase Cloud AI (Gemini 2.5 Flash) for deep\n"
        "multi-statute reasoning—NyayaPath solves the critical 72-hour window where citizens routinely lose legal rights\n"
        "due to missed statutory limitation periods, English legalese, and unaffordable consultation fees."
    )
    p1.insert_textbox(fitz.Rect(110, 275, W - 110, 400), summary_text, fontsize=12, color=TEXT_LIGHT, fontname="helv", lineheight=1.45)
    
    # 3 Chips at bottom of slide 1
    chip_w = (W - 160 - 40) / 3
    chips = [
        ("CORE DOMAIN", "Indic Voice AI & LegalTech"),
        ("INFERENCE MODEL", "Hybrid: Gemini Nano + Flash"),
        ("TARGET IMPACT", "72-Hour Statutory Limitation Rescue")
    ]
    for i, (label, val) in enumerate(chips):
        cx = 80 + i * (chip_w + 20)
        draw_card(p1, fitz.Rect(cx, 435, cx + chip_w, 495), fill_color=(0.07, 0.08, 0.12))
        p1.insert_text(fitz.Point(cx + 15, 455), label, fontsize=8.5, color=GOLD, fontname="helv")
        p1.insert_text(fitz.Point(cx + 15, 478), val, fontsize=11, color=WHITE, fontname="times-bold")

    # -------------------------------------------------------------
    # SLIDE 2: The Core Problem
    # -------------------------------------------------------------
    p2 = doc.new_page(width=W, height=H)
    add_slide_chrome(p2, "1. The Problem: The 72-Hour Legal Friction Point", "Market Need", 2)
    
    card_w = (W - 120 - 40) / 3
    col1_x = 60
    col2_x = 60 + card_w + 20
    col3_x = 60 + (card_w + 20) * 2
    
    # Box 1
    draw_card(p2, fitz.Rect(col1_x, 95, col1_x + card_w, H - 60))
    p2.insert_text(fitz.Point(col1_x + 20, 130), "40M+", fontsize=36, color=GOLD, fontname="times-bold")
    p2.insert_text(fitz.Point(col1_x + 20, 150), "Backlogged Court Cases in India", fontsize=9.5, color=TEXT_MUTED, fontname="helv")
    p2.insert_text(fitz.Point(col1_x + 20, 190), "FATAL LIMITATION DEADLINES", fontsize=11, color=WHITE, fontname="times-bold")
    t1 = (
        "In critical disputes like cheque dishonor (Sec 138 NI Act), land encroachment (Order 39 CPC), or illegal eviction, citizens hold strict 15-day and 30-day non-extendable statutory response windows.\n\n"
        "Missing this early 72-hour window permanently destroys legal remedies before an advocate is ever contacted."
    )
    p2.insert_textbox(fitz.Rect(col1_x + 20, 205, col1_x + card_w - 20, H - 75), t1, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.4)
    
    # Box 2
    draw_card(p2, fitz.Rect(col2_x, 95, col2_x + card_w, H - 60))
    p2.insert_text(fitz.Point(col2_x + 20, 130), "90%+", fontsize=36, color=GOLD, fontname="times-bold")
    p2.insert_text(fitz.Point(col2_x + 20, 150), "Speak Indic Languages, Not English", fontsize=9.5, color=TEXT_MUTED, fontname="helv")
    p2.insert_text(fitz.Point(col2_x + 20, 190), "THE LEGALESE & LANGUAGE CHASM", fontsize=11, color=WHITE, fontname="times-bold")
    t2 = (
        "All official legal codes, summonses, and agreements are written in dense Anglo-Indian legalese.\n\n"
        "Everyday citizens cannot answer basic threshold questions: 'Under what Act does this fall?', 'What evidence must I collect today?', and 'What is my legal exposure?'"
    )
    p2.insert_textbox(fitz.Rect(col2_x + 20, 205, col2_x + card_w - 20, H - 75), t2, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.4)
    
    # Box 3
    draw_card(p2, fitz.Rect(col3_x, 95, col3_x + card_w, H - 60))
    p2.insert_text(fitz.Point(col3_x + 20, 130), "₹3,000+", fontsize=36, color=GOLD, fontname="times-bold")
    p2.insert_text(fitz.Point(col3_x + 20, 150), "Average Preliminary Consultation Fee", fontsize=9.5, color=TEXT_MUTED, fontname="helv")
    p2.insert_text(fitz.Point(col3_x + 20, 190), "COST & SEVERE PRIVACY FEARS", fontsize=11, color=WHITE, fontname="times-bold")
    t3 = (
        "Citizens lose days of wages and steep upfront consultation fees just to find out if they have an actionable case.\n\n"
        "Moreover, disputes involve sensitive family property, bank details, and marital stress. Citizens rightfully refuse to send unencrypted voice recordings across public cloud servers."
    )
    p2.insert_textbox(fitz.Rect(col3_x + 20, 205, col3_x + card_w - 20, H - 75), t3, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.4)

    # -------------------------------------------------------------
    # SLIDE 3: Target Users
    # -------------------------------------------------------------
    p3 = doc.new_page(width=W, height=H)
    add_slide_chrome(p3, "2. Target Users: Who Faces The Problem", "Demographics", 3)
    
    personas = [
        ("PERSONA A: RURAL / SEMI-URBAN", "Agricultural Landholder & Farmer",
         "Disputing land survey boundaries, illegal fence damage, or fraudulent revenue mutation entries.",
         "Unfamiliar with Tehsildar vs SDO revenue court jurisdictions. Needs immediate guidance to pull 7/12 extracts, Ferfar Patra, and register a Police Station Non-Cognizable (NC) diary report before physical possession is compromised.",
         "Code of Civil Procedure (Order 39), Maharashtra Land Revenue Code / State Tenancy Acts."),
        
        ("PERSONA B: COMMERCIAL / RETAIL", "Informal SME Vendor & Trader",
         "Holding dishonored commercial cheques or unpaid supply invoices totaling ₹50,000 to ₹10,00,000.",
         "Unaware of the non-negotiable 15-day statutory demand notice window under Section 138 of the Negotiable Instruments Act following bank return memo receipt. A 3-day delay forfeits criminal prosecution rights entirely.",
         "Section 138/142 Negotiable Instruments Act 1881, Order 37 CPC Summary Suits."),
        
        ("PERSONA C: URBAN & SERVICES", "Urban Tenant & Early-Career Worker",
         "Subjected to illegal tenancy lockouts, unlawful deposit deductions, or coercive employment bond penalties.",
         "Intimidated by aggressive employer or landlord notices. Unaware that employment non-compete bonds and unilateral penalty clauses are void under Section 27 of the Indian Contract Act 1872.",
         "Model Tenancy Act, Section 27 Indian Contract Act 1872, Specific Relief Act 1963.")
    ]
    
    for i, (badge, title, ctx, pain, acts) in enumerate(personas):
        x = 60 + i * (card_w + 20)
        draw_card(p3, fitz.Rect(x, 95, x + card_w, H - 60))
        p3.insert_text(fitz.Point(x + 18, 122), badge, fontsize=8.5, color=GOLD, fontname="helv")
        p3.insert_text(fitz.Point(x + 18, 145), title, fontsize=13, color=WHITE, fontname="times-bold")
        
        body = (
            f"Context:\n{ctx}\n\n"
            f"Critical Pain Point:\n{pain}\n\n"
            f"Governing Statutes:\n{acts}"
        )
        p3.insert_textbox(fitz.Rect(x + 18, 160, x + card_w - 18, H - 75), body, fontsize=9.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.35)

    # -------------------------------------------------------------
    # SLIDE 4: The Solution & Architecture
    # -------------------------------------------------------------
    p4 = doc.new_page(width=W, height=H)
    add_slide_chrome(p4, "3. The Solution: Dual-Tier Hybrid AI Architecture", "Solution", 4)
    
    flow_w = (W - 120 - 45) / 4
    stages = [
        ("1. INTAKE LAYER", "Vernacular Voice Recognition",
         "Whisper / Gnani Prisma STT",
         "Citizens explain their legal dispute by speaking in 12 Indian regional languages.\n\n"
         "Acoustic models handle heavy accents, dialect variations, and informal Hinglish/Tanglish phrasing."),
        
        ("2. EDGE TIER (LOCAL)", "On-Device Gemini Nano",
         "Firebase AI Logic (InferenceMode.PREFER_ON_DEVICE)",
         "Extracts dispute facts, amounts, dates, and party identities directly on client device.\n\n"
         "Zero network data egress; sub-300ms execution latency; complete personal privacy."),
        
        ("3. CLOUD TIER (DEEP)", "Statutory Legal Reasoning",
         "Google Cloud (Gemini 2.5 Flash)",
         "Escalates complex multi-statute cross-referencing (NI Act, CPC, Limitation Act) to Gemini 2.5 Flash.\n\n"
         "Calculates statutory limitation clocks and synthesizes 4-step actionable roadmaps."),
        
        ("4. ACTION OUTPUT", "48kHz Voice + Case Vault",
         "Gnani Timbre v3.0 + Supabase",
         "Outputs ordered chronological steps, evidence checklists, and legal precautions.\n\n"
         "Narrated aloud in 48kHz studio Indic voice audio with speed and abort controls; stored in Case Vault.")
    ]
    
    for i, (num, heading, tech, desc) in enumerate(stages):
        x = 60 + i * (flow_w + 15)
        is_highlight = (i == 1)
        draw_card(p4, fitz.Rect(x, 95, x + flow_w, H - 60), 
                  border_color=GOLD if is_highlight else CARD_BORDER,
                  fill_color=(0.09, 0.09, 0.14) if is_highlight else CARD_BG)
        
        p4.insert_text(fitz.Point(x + 14, 122), num, fontsize=8.5, color=GOLD, fontname="helv")
        p4.insert_text(fitz.Point(x + 14, 145), heading, fontsize=12.5, color=WHITE, fontname="times-bold")
        p4.insert_text(fitz.Point(x + 14, 168), tech, fontsize=8.5, color=ACCENT_BLUE, fontname="helv")
        
        p4.insert_textbox(fitz.Rect(x + 14, 182, x + flow_w - 14, H - 75), desc, fontsize=9.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.38)

    # -------------------------------------------------------------
    # SLIDE 5: What It Depends On (Dependencies)
    # -------------------------------------------------------------
    p5 = doc.new_page(width=W, height=H)
    add_slide_chrome(p5, "4. What It Depends On: Key Technical Dependencies", "Dependencies", 5)
    
    # Table layout
    ty = 95
    row_h = 48
    headers = [("LAYER", 140), ("TECHNOLOGY / SERVICE", 280), ("OPERATIONAL ROLE & DEPENDENCY", W - 120 - 420)]
    
    # Draw table header
    hx = 60
    draw_card(p5, fitz.Rect(60, ty, W - 60, ty + 30), border_color=GOLD, fill_color=(0.12, 0.11, 0.08))
    for title, width in headers:
        p5.insert_text(fitz.Point(hx + 10, ty + 20), title, fontsize=9, color=GOLD, fontname="helv")
        hx += width
    
    dep_data = [
        ("Speech Input", "WhisperFlow / Gnani Prisma STT (v3.0)", "Converts user speech into text across 12 Indian regional languages with dialect & code-switching resilience."),
        ("Hybrid AI SDK", "Firebase AI Logic SDK (firebase/ai)", "Governs PREFER_ON_DEVICE inference routing, automatic cloud fallback, and operational telemetry."),
        ("On-Device LLM", "Chrome Built-in AI (Gemini Nano / Prompt API)", "Executes zero-latency, private fact extraction and sensitive entity redaction locally on client hardware."),
        ("Cloud AI Model", "Google Cloud Gemini 2.5 Flash", "Performs deep multi-statute comparative legal reasoning and structures actionable 4-step roadmaps."),
        ("Speech Output", "Gnani Timbre v3.0 (48kHz Studio PCM)", "Generates high-fidelity spoken legal briefs in authentic regional Indic accents with speed controls."),
        ("Application Stack", "Next.js 16 (App Router), React 19, TypeScript", "High-performance responsive legal UI, server-side actions, and dark obsidian high-contrast theme."),
        ("Case Vault", "Supabase PostgreSQL (Row-Level Security)", "Provides persistent storage for citizen case briefs, recordings, and evidence checklists with offline fallback."),
        ("Security", "Firebase App Check & Remote Config", "Protects backend APIs from abuse via attestation and enables remote management of hybrid routing policies.")
    ]
    
    for i, (layer, tech, role) in enumerate(dep_data):
        ry = ty + 35 + i * row_h
        draw_card(p5, fitz.Rect(60, ry, W - 60, ry + row_h - 6), border_color=(0.14, 0.16, 0.22), fill_color=(0.06, 0.07, 0.10))
        p5.insert_text(fitz.Point(70, ry + 24), layer, fontsize=9.5, color=WHITE, fontname="times-bold")
        p5.insert_text(fitz.Point(210, ry + 24), tech, fontsize=9.5, color=GOLD, fontname="helv")
        p5.insert_textbox(fitz.Rect(490, ry + 6, W - 70, ry + row_h - 8), role, fontsize=8.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.25)

    # -------------------------------------------------------------
    # SLIDE 6: Market Opportunity & Unit Economics
    # -------------------------------------------------------------
    p6 = doc.new_page(width=W, height=H)
    add_slide_chrome(p6, "5. Market Opportunity & Edge Unit Economics", "Business Model", 6)
    
    half_w = (W - 120 - 30) / 2
    
    # Left Box
    draw_card(p6, fitz.Rect(60, 95, 60 + half_w, H - 60))
    p6.insert_text(fitz.Point(85, 130), "THE MARKET VACUUM IN BHARAT", fontsize=14, color=WHITE, fontname="times-bold")
    
    m_text = (
        "Total Population Scale:\n"
        "1.42 Billion citizens, with 850M+ active mobile internet users entering formal digital banking, real estate, and employment.\n\n"
        "Annual Dispute Velocity:\n"
        "Over 120 million legal transactions, notices, cheque bounces, tenancy agreements, and consumer grievances are initiated every year.\n\n"
        "Advocate Density Deficit:\n"
        "India averages approximately 1.4 advocates per 1,000 citizens, heavily concentrated in Tier-1 high courts. Tier-2/3 cities and rural talukas operate in a legal counsel vacuum, making digital pre-counseling vital."
    )
    p6.insert_textbox(fitz.Rect(85, 155, 60 + half_w - 25, H - 75), m_text, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.45)
    
    # Right Box
    draw_card(p6, fitz.Rect(60 + half_w + 30, 95, W - 60, H - 60), border_color=GOLD, fill_color=(0.06, 0.07, 0.11))
    p6.insert_text(fitz.Point(60 + half_w + 55, 130), "EDGE UNIT ECONOMICS ADVANTAGE", fontsize=14, color=GOLD, fontname="times-bold")
    
    e_text = (
        "Zero-Cost Local Triage:\n"
        "Processing initial voice intake, conversational summaries, and entity extraction on Gemini Nano costs exactly $0.00 in cloud tokens. Zero server compute burn for preliminary user onboarding.\n\n"
        "65-75% Cloud Compute Savings:\n"
        "By filtering queries on the edge and invoking Gemini 2.5 Flash only for verified statutory synthesis, NyayaPath slashes cloud inference infrastructure costs by over two-thirds compared to pure cloud pipelines.\n\n"
        "Monetization Pathways:\n"
        "1. Free Citizen Tier: Instant limitation countdown clocks and evidence roadmaps.\n"
        "2. B2B Law Chamber SaaS: Case Vault Pro, client transcription, and auto-drafting.\n"
        "3. Enterprise Legal Aid APIs: Integration for financial lending and prop-tech firms."
    )
    p6.insert_textbox(fitz.Rect(60 + half_w + 55, 155, W - 85, H - 75), e_text, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.45)

    # -------------------------------------------------------------
    # SLIDE 7: Launch Plan
    # -------------------------------------------------------------
    p7 = doc.new_page(width=W, height=H)
    add_slide_chrome(p7, "6. Launch Plan: Phased Go-To-Market Strategy", "Go-To-Market", 7)
    
    phases = [
        ("PHASE 1: MONTHS 1 – 3", "Pilot & Legal Aid Integration", "Goal: 10,000 Initial Intakes",
         "- Pilot with State Legal Services Authorities (SLSA) and District Legal Aid Clinics in Maharashtra.\n\n"
         "- Partner with District Bar Associations to connect prepped citizens with verified pro-bono advocates.\n\n"
         "- Benchmark local Gemini Nano hardware performance across Android & desktop browsers."),
        
        ("PHASE 2: MONTHS 4 – 6", "Direct Vernacular Citizen Rollout", "Goal: 250,000 Active Citizen Queries",
         "- Launch zero-install Progressive Web App (PWA) across Hindi, Marathi, Tamil, and Telugu.\n\n"
         "- Deploy WhatsApp Voice Bot integration enabling voice-note intake directly from messaging apps.\n\n"
         "- Distribute Evidence Checklists through village panchayats and SME trade associations."),
        
        ("PHASE 3: MONTHS 7 – 12", "B2B Chamber Scale & e-Courts", "Goal: 5,000 Subscribed Law Chambers",
         "- Monetize Case Vault Pro: Advocate client management, client audio transcription, and notice auto-drafting.\n\n"
         "- Integrate national e-Courts Services API for real-time CNR case status tracking and automated hearing notifications.\n\n"
         "- Expand on-device offline notice generation capabilities on Gemini Nano.")
    ]
    
    for i, (badge, title, goal, pts) in enumerate(phases):
        x = 60 + i * (card_w + 20)
        draw_card(p7, fitz.Rect(x, 95, x + card_w, H - 60))
        p7.insert_text(fitz.Point(x + 18, 125), badge, fontsize=8.5, color=GOLD, fontname="helv")
        p7.insert_text(fitz.Point(x + 18, 150), title, fontsize=13, color=WHITE, fontname="times-bold")
        p7.insert_text(fitz.Point(x + 18, 172), goal, fontsize=9.5, color=ACCENT_BLUE, fontname="helv")
        
        p7.insert_textbox(fitz.Rect(x + 18, 195, x + card_w - 18, H - 75), pts, fontsize=10, color=TEXT_LIGHT, fontname="helv", lineheight=1.4)

    # -------------------------------------------------------------
    # SLIDE 8: Governance & Vision
    # -------------------------------------------------------------
    p8 = doc.new_page(width=W, height=H)
    add_slide_chrome(p8, "7. Legal Ethics, Governance & Long-Term Vision", "Governance", 8)
    
    # Left Card
    draw_card(p8, fitz.Rect(60, 95, 60 + half_w, H - 60))
    p8.insert_text(fitz.Point(85, 130), "ETHICAL & REGULATORY SAFEGUARDS", fontsize=14, color=WHITE, fontname="times-bold")
    
    gov_text = (
        "Bar Council Regulatory Compliance:\n"
        "NyayaPath operates under clear statutory disclaimers. It provides automated legal information, limitation tracking, and evidence organization under Indian law. It does not provide legal representation or establish advocate-client privilege.\n\n"
        "Privacy-by-Design Data Governance:\n"
        "Personal identifiers (names, addresses, survey numbers) remain strictly on-device during preliminary intake. Cloud transmission occurs only with explicit user consent.\n\n"
        "Anti-Hallucination Grounding:\n"
        "Prompt structures restrict output strictly to codified Indian statutes (CPC, CrPC, NI Act, Specific Relief Act), preventing speculative or invalid legal advice."
    )
    p8.insert_textbox(fitz.Rect(85, 155, 60 + half_w - 25, H - 75), gov_text, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.45)
    
    # Right Card
    draw_card(p8, fitz.Rect(60 + half_w + 30, 95, W - 60, H - 60), border_color=GOLD, fill_color=(0.06, 0.07, 0.11))
    p8.insert_text(fitz.Point(60 + half_w + 55, 130), "THE MISSION FOR BHARAT", fontsize=14, color=GOLD, fontname="times-bold")
    
    vis_text = (
        "Equal Justice Through Voice & Edge AI:\n\n"
        "NyayaPath proves that modern artificial intelligence achieves its highest civic value when engineered for digital inclusion.\n\n"
        "By combining Whisper / Indic voice technology with Firebase Hybrid AI (Gemini Nano on-device + Gemini 2.5 Flash in cloud), NyayaPath ensures that no Indian citizen forfeits their lawful rights simply because they cannot speak English or afford preliminary consultation fees.\n\n"
        "Live Production Web App:\n"
        "https://nyaya-path-gilt.vercel.app/\n\n"
        "Open-Source GitHub Repository:\n"
        "https://github.com/prathamesh-ghuge/BaatSeBrief"
    )
    p8.insert_textbox(fitz.Rect(60 + half_w + 55, 155, W - 85, H - 75), vis_text, fontsize=10.5, color=TEXT_LIGHT, fontname="helv", lineheight=1.45)

    # Save PDF
    output_path = "C:\\Users\\Acer\\Desktop\\BaatSeBrief\\NyayaPath_Pitch_Deck.pdf"
    doc.save(output_path)
    doc.close()
    print(f"PITCH_DECK_GENERATED_AT: {output_path}")

if __name__ == "__main__":
    build_pdf()
