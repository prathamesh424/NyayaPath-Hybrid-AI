-- ====================================================================
-- NyayaPath / BaatSeBrief: Complete Supabase Database Schema
-- AI-Powered LegalTech Platform for Indian Advocates & Law Firms
-- ====================================================================
-- INSTRUCTIONS TO RUN:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/deeitkeziswazepxassq
-- 2. Go to "SQL Editor" in the left sidebar.
-- 3. Click "+ New query", paste the entire contents of this file, and click "Run".
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(150),
    law_firm VARCHAR(255),
    bar_council_no VARCHAR(100),
    phone VARCHAR(50),
    preferred_language VARCHAR(20) DEFAULT 'en-IN',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to automatically create a profile record when a new user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, law_firm, bar_council_no)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Advocate'),
    COALESCE(NEW.raw_user_meta_data->>'law_firm', 'Legal Chamber'),
    COALESCE(NEW.raw_user_meta_data->>'bar_council_no', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Cases Table (Linked to Lawyer / User, accommodates both UUID & custom string IDs)
CREATE TABLE IF NOT EXISTS public.cases (
    id VARCHAR(100) PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    case_number VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    client_phone VARCHAR(50),
    client_language VARCHAR(30) DEFAULT 'indic-auto',
    case_type VARCHAR(50) NOT NULL,
    court_jurisdiction VARCHAR(255) NOT NULL,
    advocate_name VARCHAR(150) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    filing_deadline DATE,
    summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Recordings Table (Voice Notes, Live Intake Talks, WhatsApp Audio)
CREATE TABLE IF NOT EXISTS public.recordings (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    duration_seconds INT DEFAULT 0,
    file_size_bytes BIGINT DEFAULT 0,
    audio_url TEXT,
    language_hint VARCHAR(30) DEFAULT 'indic-auto',
    speaker_label VARCHAR(100) DEFAULT 'Client Voice Note',
    status VARCHAR(50) DEFAULT 'uploaded',
    error_message TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Transcripts Table (Powered by Gnani AI Prisma)
CREATE TABLE IF NOT EXISTS public.transcripts (
    id VARCHAR(100) PRIMARY KEY,
    recording_id VARCHAR(100) REFERENCES public.recordings(id) ON DELETE CASCADE,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    text_indic TEXT NOT NULL,
    text_english TEXT,
    detected_language VARCHAR(30),
    confidence_score FLOAT DEFAULT 0.95,
    word_count INT DEFAULT 0,
    segments JSONB DEFAULT '[]'::jsonb,
    provider VARCHAR(50) DEFAULT 'gnani-prisma',
    processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Case Intelligence Table (LLM Legal Extraction)
CREATE TABLE IF NOT EXISTS public.case_intelligence (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE UNIQUE,
    legal_classification VARCHAR(150),
    acts_and_sections JSONB DEFAULT '[]'::jsonb,
    narrative_summary TEXT,
    facts JSONB DEFAULT '[]'::jsonb,
    parties JSONB DEFAULT '[]'::jsonb,
    critical_dates JSONB DEFAULT '[]'::jsonb,
    financial_claims JSONB DEFAULT '[]'::jsonb,
    legal_strengths JSONB DEFAULT '[]'::jsonb,
    legal_weaknesses JSONB DEFAULT '[]'::jsonb,
    recommended_strategy TEXT,
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Timeline Events Table (Chronological Sequence)
CREATE TABLE IF NOT EXISTS public.timeline_events (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    event_date DATE NOT NULL,
    event_time VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) DEFAULT 'other',
    source_recording_title VARCHAR(255),
    is_disputed BOOLEAN DEFAULT FALSE,
    verified_by_document VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Evidence Items Table (Checklist & Documents)
CREATE TABLE IF NOT EXISTS public.evidence_items (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    importance VARCHAR(50) DEFAULT 'high',
    legal_relevance TEXT,
    suggested_source VARCHAR(255),
    document_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Follow-up Questions Table (With Gnani AI Timbre TTS Voice)
CREATE TABLE IF NOT EXISTS public.follow_up_questions (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE,
    question_number INT NOT NULL,
    question_text_english TEXT NOT NULL,
    question_text_local TEXT NOT NULL,
    language VARCHAR(30) DEFAULT 'hi-IN',
    category VARCHAR(50) NOT NULL,
    rationale TEXT,
    tts_audio_url TEXT,
    tts_status VARCHAR(50) DEFAULT 'idle',
    client_answer TEXT,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Case Briefs Table (Lawyer-ready final briefs)
CREATE TABLE IF NOT EXISTS public.case_briefs (
    id VARCHAR(100) PRIMARY KEY,
    case_id VARCHAR(100) REFERENCES public.cases(id) ON DELETE CASCADE UNIQUE,
    case_number VARCHAR(100) NOT NULL,
    court_heading VARCHAR(255) NOT NULL,
    case_caption VARCHAR(255) NOT NULL,
    summary_of_matter TEXT,
    prayer_and_relief_sought TEXT,
    advocate_notes TEXT,
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- Row Level Security (RLS) Configuration
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_up_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_briefs ENABLE ROW LEVEL SECURITY;

-- Allow public and authenticated access for NyayaPath frontend
DROP POLICY IF EXISTS "Public access profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public access cases" ON public.cases;
DROP POLICY IF EXISTS "Public access recordings" ON public.recordings;
DROP POLICY IF EXISTS "Public access transcripts" ON public.transcripts;
DROP POLICY IF EXISTS "Public access case_intelligence" ON public.case_intelligence;
DROP POLICY IF EXISTS "Public access timeline_events" ON public.timeline_events;
DROP POLICY IF EXISTS "Public access evidence_items" ON public.evidence_items;
DROP POLICY IF EXISTS "Public access follow_up_questions" ON public.follow_up_questions;
DROP POLICY IF EXISTS "Public access case_briefs" ON public.case_briefs;

CREATE POLICY "Public access profiles" ON public.profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access cases" ON public.cases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access recordings" ON public.recordings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access transcripts" ON public.transcripts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access case_intelligence" ON public.case_intelligence FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access timeline_events" ON public.timeline_events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access evidence_items" ON public.evidence_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access follow_up_questions" ON public.follow_up_questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public access case_briefs" ON public.case_briefs FOR ALL USING (true) WITH CHECK (true);

-- ====================================================================
-- Initial Seed Data: Realistic Indian Legal Matters
-- ====================================================================
INSERT INTO public.cases (
    id, case_number, title, client_name, client_phone, client_language,
    case_type, court_jurisdiction, advocate_name, status, filing_deadline, summary
) VALUES 
(
    'case-pune-land-101',
    'RCS/2024/742',
    'Ramesh Patil vs Sudhir Deshmukh (Haveli Land Possession & Injunction)',
    'Ramesh Bapurao Patil',
    '+91 98220 14890',
    'mr-IN',
    'property_dispute',
    'Civil Judge Senior Division (CJSD), Pune',
    'Adv. Ashish Deshpande',
    'brief_ready',
    '2024-11-20',
    'Dispute over agricultural land Gat No. 142/2 (2.5 Acres) at Wagholi, Haveli. Respondent encroached with earthmovers claiming forged unregistered MoU and failed to pay ₹45,00,000 balance consideration.'
),
(
    'case-delhi-cheque-102',
    'CC/NI/2024/1892',
    'Apex Logistics vs Rajesh Gupta (Sec 138 NI Act Cheque Bounce ₹25L)',
    'Vikram Malhotra',
    '+91 98110 32145',
    'hi-IN',
    'cheque_bounce',
    'Special Metropolitan Magistrate (NI Act), Saket District Court, New Delhi',
    'Adv. Ashish Deshpande',
    'in_review',
    '2024-11-15',
    'Cheque No. 440219 for ₹25,00,000 dishonoured for "Funds Insufficient". Legal notice dispatched under Section 138 of Negotiable Instruments Act. Accused failed to pay within statutory 15 days.'
),
(
    'case-mumbai-commercial-103',
    'COMM/2024/408',
    'BrandCraft Digital vs NeoVenture Retail (Commercial Invoices ₹18.75L)',
    'Ananya Roy',
    '+91 99201 88412',
    'en-IN',
    'commercial',
    'Commercial Division, City Civil Court, Mumbai',
    'Adv. Ashish Deshpande',
    'active',
    '2024-12-15',
    'Recovery of outstanding operational dues of ₹18,75,000 under signed Master Services Agreement. WhatsApp voice messages contain clear admission of liability by Defendant CEO.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.recordings (
    id, case_id, title, file_name, duration_seconds, file_size_bytes,
    language_hint, speaker_label, status
) VALUES
(
    'rec-pune-01',
    'case-pune-land-101',
    'WhatsApp Audio - Client initial complaint (मराठी/Hinglish)',
    'WA_Audio_RameshPatil_24Oct.opus',
    142,
    2450000,
    'mr-IN',
    'Client (Ramesh Patil)',
    'completed'
),
(
    'rec-pune-02',
    'case-pune-land-101',
    'Phone Call Recording - Confrontation with Builder Sudhir Deshmukh',
    'Call_Rec_Deshmukh_Threat_18Aug.m4a',
    188,
    3100000,
    'mr-IN',
    'Client & Opposite Party (Deshmukh)',
    'completed'
),
(
    'rec-delhi-01',
    'case-delhi-cheque-102',
    'Voice Note - Cheque delivery & Bank return explanation (हिंदी)',
    'VN_VikramMalhotra_ChequeBounce.m4a',
    165,
    2800000,
    'hi-IN',
    'Client (Vikram Malhotra)',
    'completed'
),
(
    'rec-mumbai-01',
    'case-mumbai-commercial-103',
    'WhatsApp Audio - Payment assurance from CEO Verma (Hinglish)',
    'WhatsApp_Verma_Promise_Payment.ogg',
    95,
    1600000,
    'indic-auto',
    'Opposite Party CEO (Verma)',
    'completed'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.transcripts (
    id, recording_id, case_id, text_indic, text_english,
    detected_language, confidence_score, word_count, provider
) VALUES
(
    'tr-pune-01',
    'rec-pune-01',
    'case-pune-land-101',
    'वकील साहेब, नमस्कार. मी रमेश बापुराव पाटील बोलतोय वाघोलीहून. आमची वडिलोपार्जित शेतजमीन आहे, गट नंबर १४२/२, क्षेत्र अडीच एकर. सुधीर देशमुख, जो सहकार ग्रुपचा बिल्डर आहे, त्याने जानेवारी २०२४ मध्ये आमच्याशी बोलणी केली होती. त्याने एकूण ५० लाख रुपयांत व्यवहार ठरवला होता. त्याने ५ लाख रुपये टोकन दिले आणि उर्वरित ४५ लाख रुपये ३ महिन्यांत देतो असं सांगितलं होतं. पण त्याने एकही रुपया पुढचा दिला नाही. आता अचानक काल सकाळी तो JCB आणि १०-१२ गुंड घेऊन आला आणि आमची तारेची कुंपण तोडून टाकली.',
    'Advocate Sir, Namaskar. I am Ramesh Bapurao Patil speaking from Wagholi. We have ancestral agricultural land, Gat No. 142/2, measuring 2.5 acres. Sudhir Deshmukh, who is a builder with Sahakar Group, approached us in January 2024. He agreed on a total deal of ₹50,00,000. He paid ₹5,00,000 as token advance and promised to pay the balance ₹45,00,000 within 3 months. But he did not pay a single rupee afterwards. Now suddenly yesterday morning he came with JCB machines and 10-12 goons and demolished our barbed wire fencing.',
    'mr-IN',
    0.98,
    154,
    'gnani-prisma'
),
(
    'tr-delhi-01',
    'rec-delhi-01',
    'case-delhi-cheque-102',
    'नमस्ते वकील साहब। मैं विक्रम मल्होत्रा, एपेक्स लॉजिस्टिक्स से बात कर रहा हूं। राजेश गुप्ता जी को हमने ट्रांसपोर्ट सर्विस दी थी जिसका ₹25,00,000 का बिल बकाया था। उन्होंने हमें 15 सितंबर को चेक दिया था नंबर 440219। जब हमने 18 सितंबर को बैंक में लगाया तो वह इनसफिशिएंट फंड्स की वजह से बाउंस हो गया। हमने 25 सितंबर को लीगल नोटिस भी भेजा पर उन्होंने अब तक कोई जवाब या पेमेंट नहीं दिया।',
    'Namaste Advocate Sahib. I am Vikram Malhotra speaking from Apex Logistics. We provided transport services to Rajesh Gupta for which an outstanding invoice of ₹25,00,000 was due. He gave us Cheque No. 440219 dated 15th September. When presented on 18th September, it was dishonoured due to Insufficient Funds. We dispatched a statutory legal notice on 25th September, but he has neither replied nor cleared the dues.',
    'hi-IN',
    0.97,
    140,
    'gnani-prisma'
),
(
    'tr-mumbai-01',
    'rec-mumbai-01',
    'case-mumbai-commercial-103',
    'Hello Ananya, Verma here from NeoVenture. Dekho, I completely accept that ₹18.75 lakhs is balance from our side for the digital branding project. Humari funding thodi delay ho gayi hai. Next month 10th tak main clear kar dunga. Please legal action mat lena.',
    'Hello Ananya, Verma here from NeoVenture. Look, I completely accept that ₹18.75 lakhs is balance from our side for the digital branding project. Our funding got slightly delayed. I will clear it by the 10th of next month. Please do not take legal action.',
    'en-IN',
    0.96,
    95,
    'gnani-prisma'
)
ON CONFLICT (id) DO NOTHING;
