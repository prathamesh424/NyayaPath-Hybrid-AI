// Notice & Agreement Explainer Engine for NyayaPath
import { LanguageCode, NoticeExplanation, LawyerMeetingPrepKit, CaseType, DocumentClauseItem } from '@/types';
import { getLanguageMeta } from '@/lib/languages';

export interface SampleDocumentItem {
  id: string;
  title: string;
  category: 'notices' | 'agreements';
  subCategory: string;
  language: LanguageCode;
  noticeText: string;
}

export const SAMPLE_NOTICES: SampleDocumentItem[] = [
  // 1. Traffic e-Challan & Notice u/s 133 Motor Vehicles Act
  {
    id: 'sample-echallan',
    title: 'Traffic e-Challan & Statutory Notice u/s 133 MVA',
    category: 'notices',
    subCategory: 'Traffic / Motor Vehicles / RTO',
    language: 'hi-IN',
    noticeText: `E-CHALLAN / STATUTORY VIOLATION NOTICE UNDER MOTOR VEHICLES ACT, 1988 (AMENDED 2019)
Notice / Challan No: DL849201940192
Vehicle Regn No: DL-03-CC-8421 (Private Motor Vehicle)
Date & Time of Violation: 28-10-2024 14:22 hrs
Location / Junction: Ring Road Outer Crossing, New Delhi
Issuing Authority: Traffic Police Department & RTO Enforcement Directorate

RECORDED TRAFFIC OFFENSES & AUTOMATED SPEED CAMERA EVIDENCE:
1. Section 183(1) MVA - Driving motor vehicle in excess of permissible speed limit (Recorded Speed: 78 km/h in 50 km/h zone). Camera Frame: #DL-CAM-491. Statutory Fine: ₹2,000/-
2. Section 184 MVA - Dangerous driving / Jumping red traffic signal at junction. Fine: ₹1,000/-
Total Compounding Fine Imposed: ₹3,000/-

STATUTORY INSTRUCTIONS TO OWNER / ACCUSED:
1. You are called upon to compound the offense by paying the sum of ₹3,000/- within 60 (Sixty) days via official portal: echallan.parivahan.gov.in.
2. If you contest this challan (erroneous vehicle capture or fake number plate), file an online grievance on the Parivahan portal or dispute before the Virtual Traffic Court.
3. Failure to pay within 60 days shall cause this challan to be transmitted to the Metropolitan Magistrate / Virtual Court (vcourts.gov.in). Continued non-payment shall lead to impounding of vehicle RC, blacklisting on Vahan database, and suspension of Driving License under Section 19 of the Motor Vehicles Act.`,
  },

  // 2. Consumer Protection Legal Notice
  {
    id: 'sample-consumer',
    title: 'Consumer Protection Notice for Defective Goods & Refund',
    category: 'notices',
    subCategory: 'Consumer Rights & Warranty',
    language: 'hi-IN',
    noticeText: `LEGAL DEMAND NOTICE UNDER CONSUMER PROTECTION ACT, 2019 (SECTION 35)

To: Customer Relations & Grievance Redressal Officer, M/s Nova Retail Electronics Pvt. Ltd., Okhla Phase-II, New Delhi.
From: Adv. Priya Sharma, Chamber 210, Patiala House Courts, on behalf of Complainant Mr. Rohan Gupta, Delhi.

Sir/Madam,
Under instructions from and on behalf of my client Mr. Rohan Gupta, I hereby serve upon you this Statutory Consumer Legal Notice:
1. That on 15.08.2024, my client purchased an Ultra HD Smart Television (Invoice #NR-89412) for ₹54,999/- with a comprehensive 2-year manufacturer warranty.
2. That within 10 days of installation, the internal display panel suffered catastrophic breakdown and ceased functioning.
3. That despite 4 formal written service requests (Service Ticket #TC-20941) and visits by your authorized technicians, your company refused to replace the defective unit or issue a refund, citing frivolous excuses.
4. You are hereby called upon to either replace the defective television with a brand new sealed unit or refund the entire purchase consideration of ₹54,999/- along with ₹15,000/- compensation for mental harassment within 15 (FIFTEEN) days of receipt of this notice, failing which a formal Consumer Complaint shall be instituted before the District Consumer Disputes Redressal Commission (DCDRC) under Section 35 of the Consumer Protection Act, 2019 at your sole risk, cost, and legal consequences.`,
  },

  // 3. Cheque Bounce Sec 138 NI Act
  {
    id: 'sample-sec138',
    title: 'Sec 138 NI Act Cheque Bounce Notice (₹3.5L)',
    category: 'notices',
    subCategory: 'Cheque Dishonour / Banking',
    language: 'hi-IN',
    noticeText: `LEGAL DEMAND NOTICE UNDER SECTION 138 OF NEGOTIABLE INSTRUMENTS ACT, 1881

To: Mr. Manoj Kumar Sharma, Resident of Flat 402, Sector 15, Rohini, New Delhi.
From: Adv. R.K. Singhania, Chamber No. 412, Saket District Courts, New Delhi.
On behalf of: M/s Apex Electricals & Traders, Okhla Phase-II, New Delhi.

Under instructions from and on behalf of my client M/s Apex Electricals, I hereby serve upon you this Statutory Legal Notice:

1. That against legally enforceable debt and liability for electrical supplies delivered under Invoice No. 892, you issued Cheque No. 204819 dated 10.09.2024 for an amount of ₹3,50,000/- drawn on State Bank of India, Rohini Branch.
2. That on 18.09.2024, my client presented the said cheque through their banker Punjab National Bank, which returned unpaid on 20.09.2024 with official returning memo citing "FUNDS INSUFFICIENT".
3. That by this notice, you are called upon to remit the said sum of ₹3,50,000/- to my client within 15 (FIFTEEN) days of the receipt of this notice, failing which my client shall initiate criminal prosecution against you under Section 138 and 141 of Negotiable Instruments Act without further notice, at your cost and consequences.`,
  },

  // 4. Tenancy Eviction Notice
  {
    id: 'sample-eviction',
    title: 'Tenant Eviction & Tenancy Termination Notice',
    category: 'notices',
    subCategory: 'Tenancy / Landlord Dispute',
    language: 'mr-IN',
    noticeText: `NOTICE OF TERMINATION OF TENANCY UNDER SECTION 106 OF TRANSFER OF PROPERTY ACT, 1882

To: Mr. Sandeep Gokhale, Flat No. 12, Swapnashilp Apartments, Kothrud, Pune - 411038.
From: Adv. Suresh K. Joshi, on behalf of Landlord Mr. Arvind Godbole, Erandwane, Pune.

Sir,
Under instructions of my client Mr. Arvind Godbole, I issue this notice:
1. You are a monthly tenant in respect of Flat No. 12, Swapnashilp Apartments at a monthly rent of ₹22,000/- under Leave and License Agreement dated 01.11.2022.
2. You have defaulted in paying rent for the past 4 months amounting to ₹88,000/- despite repeated reminders.
3. My client does not wish to continue your tenancy and hereby terminates the same with effect from 30 days from receipt of this notice.
4. You are hereby called upon to quit, vacate and deliver vacant peaceful possession of the suit premises along with ₹88,000/- arrears within 30 days, failing which an eviction suit under the Maharashtra Rent Control Act, 1999 shall be instituted before the Small Causes Court, Pune.`,
  },

  // 5. Section 41A Police Summons
  {
    id: 'sample-police41a',
    title: 'Section 41A Police Summons (Cyber Crime)',
    category: 'notices',
    subCategory: 'Police & Criminal Procedure',
    language: 'hi-IN',
    noticeText: `NOTICE TO JOIN INVESTIGATION UNDER SECTION 41A Cr.P.C. / SECTION 35(3) BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS)

Office of the Station House Officer (SHO), Cyber Crime Police Station, Cyberabad, Hyderabad.
Notice No: CCPS/CYB/2024/794

To: Mr. Ankit Agarwal, Bangalore, Karnataka.
Subject: Investigation of FIR No. 248/2024 u/s 318(4), 316(2) BNS (Cheating & Criminal Breach of Trust).

Whereas an FIR has been registered at this Police Station alleging fraudulent investment collection through digital platforms.
During investigation, it has been revealed that your registered mobile number and bank account received transactions related to the alleged funds.

You are hereby directed to appear in person before the undersigned Investigating Officer at Cyber Crime Police Station, Cyberabad on 15th November 2024 at 11:00 AM along with:
1. Bank Account statement for the past 12 months.
2. Identity and address proof (Aadhaar & PAN).
3. Explanation regarding transactions with complainant.

Failure to attend or comply with the directions may render you liable for arrest under Section 41A(3) CrPC / Section 35(5) BNSS.`,
  },

  // 6. Rental Agreement
  {
    id: 'sample-rental-agreement',
    title: 'Rental Agreement with 11-Month Lock-in & Deposit Trap',
    category: 'agreements',
    subCategory: 'Rental / Leave & License',
    language: 'mr-IN',
    noticeText: `RESIDENTIAL LEAVE AND LICENSE AGREEMENT (DRAFT)

BETWEEN: Smt. Anuradha Kulkarni (Licensor / Owner) AND Shri Rahul Deshmukh (Licensee / Tenant)
Premises: Flat No. 504, Green Meadows, Baner, Pune. Monthly Compensation: ₹28,000/-. Refundable Security Deposit: ₹1,50,000/-.

CONFUSING & CRITICAL CLAUSES:
Clause 4 (Lock-in Period): The Licensee shall strictly observe an 11-month non-negotiable lock-in period. If the Licensee vacates prior to the expiry of 11 months, the entire security deposit of ₹1,50,000/- shall stand forfeited unconditionally by the Licensor.
Clause 7 (Inspection & Access): The Licensor or her authorized representatives shall have the unrestricted right to enter the licensed premises at any hour of the day or night without prior written or oral notice to the Licensee.
Clause 11 (Overstay Liquidated Damages): In the event the Licensee fails to vacate upon expiry of notice, the Licensee shall pay liquidated damages of ₹2,500/- per day in addition to double the monthly rent.
Clause 14 (Repairs & Maintenance): All structural repairs, electrical rewiring, and major plumbing defects occurring during occupancy shall be borne solely at the cost of the Licensee without right of reimbursement.`,
  },

  // 7. Employment Contract
  {
    id: 'sample-employment-contract',
    title: 'IT Employment Contract with 2-Year Bond & ₹3L Penalty',
    category: 'agreements',
    subCategory: 'Employment & Service Bond',
    language: 'hi-IN',
    noticeText: `EMPLOYMENT CONTRACT & SERVICE AGREEMENT

EMPLOYER: Apex SoftTech Solutions Pvt. Ltd., Bengaluru
EMPLOYEE: Sneha Patil (Software Engineer - Trainee)
Designation: Associate Software Engineer. Base Compensation: ₹4,20,000/- per annum.

CRITICAL TERMS & BOND RESTRICTIONS:
Clause 5 (Mandatory Minimum Service Period): The Employee agrees to serve the Company for a minimum, mandatory period of 24 (Twenty-Four) months from the date of joining. In the event the Employee resigns, abandons service, or is terminated for misconduct before 24 months, the Employee shall immediately pay the Company liquidated damages of ₹3,00,000/- (Rupees Three Lakhs) towards alleged training expenses.
Clause 9 (Post-Termination Non-Compete): For a period of 24 months following cessation of employment, the Employee shall not directly or indirectly accept employment with any firm, competitor, or client engaged in similar software development anywhere in India.
Clause 12 (Unilateral Termination): The Company reserves the unilateral right to terminate the Employee with 24 hours notice or payment in lieu, whereas the Employee must serve a mandatory 90-day notice period.
Clause 16 (Original Educational Certificates): The Employee agrees to deposit original Degree and 12th marksheets with HR custody during the bond period.`,
  },

  // 8. Personal Loan Agreement
  {
    id: 'sample-loan-agreement',
    title: 'Personal Loan Paper with 36% Interest & Blank Cheques',
    category: 'agreements',
    subCategory: 'Personal Loan & NBFC Financing',
    language: 'hi-IN',
    noticeText: `UNSECURED PERSONAL LOAN FACILITY AGREEMENT

LENDER: QuickCred Finance NBFC Pvt. Ltd.
BORROWER: Amit Verma. Sanctioned Principal: ₹2,00,000/-. Nominal APR: 18% p.a.

RESTRICTIVE & PENAL COVENANTS:
Clause 6 (Default Penal Interest): In the event of default in any monthly installment, the Borrower shall be liable to pay penal interest calculated at the rate of 3% per month (36% compounded annually) on the total overdue balance.
Clause 9 (Security Undated Cheques): The Borrower shall deliver 6 (Six) signed, blank undated cheques to the Lender. The Lender is irrevocably authorized to fill in the date and any amount claimed as overdue and present the same for encashment without prior notice.
Clause 13 (Foreclosure Charges): In case the Borrower desires to prepay or foreclose the loan before 18 months, a foreclosure penalty of 6% of the outstanding principal plus GST shall be levied.
Clause 17 (Waiver of Notice): The Borrower hereby expressly waives all rights to receive statutory pre-sale notices or dispute mediation under the Arbitration and Conciliation Act, 1996.`,
  },
];

// ========================================================
// Multilingual Explanations for 12 Indian Regional Languages
// ========================================================
export function getNoticeIndicExplanation(
  category:
    | 'traffic'
    | 'consumer'
    | 'tax'
    | 'summons'
    | 'sarfaesi'
    | 'cheque'
    | 'eviction'
    | 'police'
    | 'employment'
    | 'rental'
    | 'loan'
    | 'general',
  lang: LanguageCode = 'hi-IN'
): string {
  const table: Record<string, Partial<Record<LanguageCode, string>>> = {
    traffic: {
      'mr-IN':
        'ट्रॅफिक ई-चलान हे मोटार वाहन कायद्यानुसार जारी करण्यात आलेली नोटीस किंवा दंड आहे. आपण echallan.parivahan.gov.in या अधिकृत सरकारी पोर्टलवर जाऊन वाहन क्रमांक टाकून ऑनलाइन दंड भरू शकता. जर चलान चुकीचे आले असेल तर व्हर्च्युअल कोर्ट किंवा ट्रॅफिक कोर्टात दाद मागण्याचा तुम्हाला पूर्ण कायदेशीर अधिकार आहे.',
      'gu-IN':
        'ટ્રાફિક ઈ-ચલાન મોટર વાહન અધિનિયમ હેઠળ જારી કરવામાં આવેલી કાયદેસર નોટિસ છે. તમે echallan.parivahan.gov.in પોર્ટલ પર ઓનલાઇન દંડ ભરી શકો છો અથવા ખોટો ચલાન હોય તો વર્ચ્યુઅલ કોર્ટમાં વાંધો નોંધાવી શકો છો.',
      'bn-IN':
        'ট্রাফিক ই-চালান মোটর ভেহিকেলস অ্যাক্টের অধীনে জারি করা একটি আইনি নোটিশ। আপনি echallan.parivahan.gov.in পোর্টালে অনলাইন জরিমানা প্রদান করতে পারেন অথবা ভুল হলে ভার্চুয়াল আদালতে আপত্তি জানাতে পারেন।',
      'ta-IN':
        'போக்குவரத்து இ-சலான் மோட்டார் வாகனச் சட்டத்தின் கீழ் வழங்கப்பட்ட அதிகாரப்பூர்வ அறிவிப்பாகும். echallan.parivahan.gov.in இணையதளத்தில் அபராதத்தை ஆன்லைனில் செலுத்தலாம் அல்லது தவறான சலான் எனில் விர்ச்சுவல் நீதிமன்றத்தில் முறையிடலாம்.',
      'te-IN':
        'ట్రాఫిక్ ఇ-చలాన్ మోటారు వాహనాల చట్టం కింద జారీ చేసిన నోటీసు. మీరు echallan.parivahan.gov.in లో ఆన్‌లైన్ ద్వారా జరిమానా చెల్లించవచ్చు లేదా తప్పుగా వేసినట్లయితే వర్చువల్ కోర్టులో అభ్యంతరం తెలపవచ్చు.',
      'kn-IN':
        'ಸಂಚಾರ (ಟ್ರಾಫಿಕ್) ಇ-ಚಲನ್ ಮೋಟಾರು ವಾಹನ ಕಾಯ್ದೆಯಡಿ ನೀಡಲಾದ ಕಾನೂನು ನೋಟಿಸ್ ಆಗಿದೆ. ನೀವು echallan.parivahan.gov.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಆನ್‌ಲೈನ್ ದಂಡ ಪಾವತಿಸಬಹುದು ಅಥವಾ ತಪ್ಪಾಗಿದ್ದರೆ ವರ್ಚುವಲ್ ಕೋರ್ಟ್‌ನಲ್ಲಿ ಆಕ್ಷೇಪಣೆ ಸಲ್ಲಿಸಬಹುದು.',
      'ml-IN':
        'ട്രാഫിക് ഇ-ചലാൻ മോട്ടോർ വാഹന നിയമപ്രകാരം നൽകിയ നിയമപരമായ നോട്ടീസാണ്. echallan.parivahan.gov.in പോർട്ടലിൽ ഓൺലൈനായി പിഴയടയ്ക്കാം, തെറ്റായ ചലാനാണെങ്കിൽ വെർച്വൽ കോടതിയിൽ ചോദ്യം ചെയ്യാം.',
      'pa-IN':
        'ਟ੍ਰੈਫਿਕ ਈ-ਚਲਾਨ ਮੋਟਰ ਵਹੀਕਲ ਐਕਟ ਅਧੀਨ ਜਾਰੀ ਕੀਤਾ ਕਾਨੂੰਨੀ ਨੋਟਿਸ ਹੈ। ਤੁਸੀਂ echallan.parivahan.gov.in ਪੋਰਟਲ \'ਤੇ ਆਨਲਾਈਨ ਜੁਰਮਾਨਾ ਭਰ ਸਕਦੇ ਹੋ ਜਾਂ ਗਲਤ ਚਲਾਨ ਹੋਣ \'ਤੇ ਵਰਚੁਅਲ ਅਦਾਲਤ ਵਿੱਚ ਚੁਣੌਤੀ ਦੇ ਸਕਦੇ ਹੋ।',
      'or-IN':
        'ଟ୍ରାଫିକ୍ ଇ-ଚାଲାଣ ମୋଟର ଯାନ ଆଇନ ଅନୁଯାୟୀ ଏକ ଆଇନଗତ ନୋଟିସ୍ ଅଟେ। ଆପଣ echallan.parivahan.gov.in ରେ ଅନଲାଇନ୍ ଜୋରିମାନା ଦେଇପାରିବେ କିମ୍ବା ଭର୍ଚୁଆଲ୍ କୋର୍ଟରେ ଆପତ୍ତି କରିପାରିବେ।',
      'as-IN':
        'ট্ৰেফিক ই-চালান মটৰ বাহন আইনৰ অধীনত জাৰি কৰা আইনী জাননী। আপুনি echallan.parivahan.gov.in প’ৰ্টেলত অনলাইন জৰিমনা পৰিশোধ কৰিব পাৰে বা ভুল হ’লে ভাৰ্চুৱেল আদালতত আপত্তি কৰিব পাৰে।',
      'ur-IN':
        'ٹریفک ای چالان موٹر وہیکلز ایکٹ کے تحت جاری کردہ قانونی نوٹس ہے۔ آپ echallan.parivahan.gov.in پر آن لائن جرمانہ ادا کر سکتے ہیں یا غلط ہونے پر ورچوئل کورٹ میں رجوع کر سکتے ہیں۔',
      'en-IN':
        'This is an official traffic violation notice or e-challan issued under the Motor Vehicles Act, 1988. You can compound the penalty online on echallan.parivahan.gov.in within 60 days or contest it before the Virtual Court if wrongfully issued.',
      'hi-IN':
        'ट्रैफिक चालान मोटर वाहन अधिनियम, 1988 के तहत जारी किया गया कानूनी नोटिस या जुर्माना है। आप आधिकारिक Parivahan e-Challan पोर्टल (echallan.parivahan.gov.in) पर जाकर अपने वाहन नंबर या चालान नंबर से इसका ऑनलाइन भुगतान कर सकते हैं। यदि चालान गलत कटा है, तो आपको वर्चुअल कोर्ट में आपत्ति दर्ज करने का पूरा अधिकार है।',
    },
    consumer: {
      'mr-IN':
        'ही ग्राहक संरक्षण कायदा, २०१९ अन्वये सदोष वस्तू, सेवेतील त्रुटी किंवा परतावा नाकारल्याबद्दल पाठवण्यात आलेली कायदेशीर नोटीस आहे. १५-३० दिवसांत तोडगा न निघाल्यास जिल्हा ग्राहक तक्रार निवारण आयोगात केस दाखल करता येते.',
      'hi-IN':
        'यह उपभोक्ता संरक्षण अधिनियम, 2019 के तहत खराब सामान, दोषपूर्ण सेवा या धनवापसी (Refund) से इनकार करने पर भेजा गया कानूनी नोटिस है। 15-30 दिनों में समाधान न होने पर जिला उपभोक्ता आयोग (DCDRC) में शिकायत दर्ज की जा सकती है।',
      'en-IN':
        'This is a statutory consumer dispute notice under the Consumer Protection Act, 2019 alleging defective goods, deficient service, or refusal of refund. Failure to resolve allows the consumer to file before the District Consumer Commission.',
    },
    tax: {
      'mr-IN':
        'ही प्राप्तिकर कायदा, १९६१ किंवा जीएसटी कायद्यान्वये जारी केलेली कर पूर्तता नोटीस आहे. विहित मुदतीत अधिकृत ई-फायलिंग पोर्टलवर आवश्यक कागदपत्रांसह खुलासा सादर करणे बंधनकारक असते.',
      'hi-IN':
        'यह आयकर अधिनियम, 1961 या जीएसटी कानून के तहत जारी किया गया वैधानिक नोटिस है। इसमें निर्दिष्ट वित्तीय लेनदेन या रिटर्न की जांच के लिए निर्धारित समय में ऑनलाइन ई-फाइलिंग पोर्टल पर जवाब देना अनिवार्य होता है।',
      'en-IN':
        'This is a statutory tax assessment or verification notice issued under the Income-tax Act, 1961 or GST Act requiring electronic verification and compliance on the official e-filing portal.',
    },
    summons: {
      'mr-IN':
        'हे न्यायालयाने जारी केलेले अधिकृत समन्स किंवा हजेरी नोटीस आहे. दिवाणी प्रकरणात समन्स मिळाल्यापासून ३० दिवसांच्या आत वकिलामार्फत लेखी म्हणणे (Written Statement) दाखल करणे बंधनकारक आहे.',
      'hi-IN':
        'यह अदालत द्वारा जारी किया गया औपचारिक समन्स या पेशी आदेश है। दीवानी मामलों में समन्स मिलने के 30 दिनों के भीतर अपना लिखित जवाब (Written Statement) दाखिल करना आवश्यक होता है।',
      'en-IN':
        'This is a formal judicial summons or court appearance notice requiring personal or advocate representation and submission of a written defense within 30 days.',
    },
    sarfaesi: {
      'mr-IN':
        'ही सरफेसी कायदा, २००२ च्या कलम १३(२) अन्वये बँकेने पाठवलेली ६० दिवसांची कर्ज वसुली नोटीस आहे. या मुदतीत लेखी आक्षेप नोंदवणे किंवा बँकेशी सेटलमेंट चर्चा करणे गरजेचे असते.',
      'hi-IN':
        'यह सरफेसी अधिनियम, 2002 की धारा 13(2) के तहत बैंक द्वारा भेजा गया 60 दिनों का मांग नोटिस है। 60 दिनों के भीतर लिखित आपत्ति दर्ज करना या बैंक के साथ समाधान/ओटीएस वार्ता करना आवश्यक है।',
      'en-IN':
        'This is a bank loan recall notice issued under Section 13(2) of the SARFAESI Act, 2002 granting a 60-day window to raise statutory objections under Section 13(3A) or restructure debt.',
    },
    cheque: {
      'mr-IN':
        'चेक बाऊन्स झाल्यावर कोर्टात फौजदारी केस दाखल करण्यापूर्वी ही कायदेशीर नोटीस पाठवली जाते. नोटीस मिळाल्याच्या तारखेपासून १५ दिवसांच्या आत रक्कम भरणे किंवा वकिलामार्फत रीतसर उत्तर देणे कायद्याने आवश्यक असते.',
      'hi-IN':
        'यह चेक बाउंस होने पर कोर्ट में केस करने से पहले भेजा गया कानूनी नोटिस है। सामने वाले का दावा है कि आपका चेक खाते में पैसे न होने से बाउंस हुआ। नोटिस मिलने की तारीख से 15 दिन के भीतर आपको या तो पैसे चुकाने होते हैं या वकील के ज़रिए इसका कानूनी जवाब देना होता है।',
      'en-IN':
        'This is a statutory demand notice sent before filing a criminal complaint under Section 138 of the Negotiable Instruments Act. You have strictly 15 days from delivery to either settle the claim or send a formal legal reply.',
    },
    eviction: {
      'mr-IN':
        'घरमालकाने तुमचे भाडेकरार संपवून घर रिकामे करण्याची नोटीस पाठवली आहे. कायद्यानुसार घरमालक स्वतःहून तुम्हाला बळजबरीने बाहेर काढू शकत नाही किंवा कुलूप लावू शकत नाही; त्यासाठी त्यांना कोर्टातून रीतसर आदेश मिळवावा लागतो.',
      'hi-IN':
        'मकान मालिक ने किरायेदारी समाप्त कर मकान खाली करने की नोटिस भेजी है। कानून के अनुसार मकान मालिक जबरन आपको बाहर नहीं निकाल सकता या ताला नहीं लगा सकता; इसके लिए अदालत से आदेश लेना अनिवार्य है।',
      'en-IN':
        'Your landlord has sent a termination of tenancy notice demanding vacant possession. Under Indian tenancy law, a landlord cannot forcefully dispossess or lock you out without a decree from a competent civil court.',
    },
    police: {
      'mr-IN':
        'तपासात हजर राहण्याची ही अधिकृत नोटीस आहे, हे अटक वॉरंट नाही! सर्वोच्च न्यायालयाच्या मार्गदर्शक तत्त्वांप्रमाणे, ७ वर्षांपर्यंत शिक्षा असलेल्या गुन्ह्यांमध्ये पोलीस थेट अटक न करता बाजू मांडण्याची संधी देतात.',
      'hi-IN':
        'यह जांच में शामिल होने का पुलिस नोटिस है। यह गिरफ़्तारी वारंट नहीं है! सुप्रीम कोर्ट के दिशानिर्देशों के अनुसार, आपको अपनी बात रखने और दस्तावेज़ प्रस्तुत करने का मौक़ा दिया गया है।',
      'en-IN':
        'This is an official notice to join investigation under Section 41A CrPC / Section 35(3) BNSS. It is not an arrest warrant; by Supreme Court guidelines, it gives you an opportunity to explain your position.',
    },
    employment: {
      'mr-IN':
        'या नोकरीच्या करारामध्ये जाचक अटी आहेत. भारतीय करार कायदा कलम २७ नुसार, नोकरी सोडल्यानंतर दुसऱ्या कंपनीत काम करण्यास बंदी घालणारी (Non-Compete) अट भारतात बेकायदेशीर व अवैध ठरते. मूळ शैक्षणिक कागदपत्रे जमा करून ठेवणेही कायद्यानुसार अवैध आहे.',
      'hi-IN':
        'इस नौकरी के अनुबंध में अत्यधिक एकतरफा और अनुचित शर्तें हैं। भारतीय अनुबंध अधिनियम की धारा 27 के तहत नौकरी छोड़ने के बाद काम करने से रोकने वाली (Non-Compete) शर्त पूरी तरह अवैध है। मूल प्रमाण पत्र जमा कराना भी गैरकानूनी है।',
      'en-IN':
        'This employment contract contains severe restrictions. Under Section 27 of the Indian Contract Act, post-employment non-compete clauses are completely void in India. Employers cannot hold original degree certificates.',
    },
    rental: {
      'mr-IN':
        'या भाडेकरारामध्ये घरमालकाच्या बाजूने अनेक एकतर्फी अटी आहेत. ११ महिन्यांपूर्वी घर सोडल्यास संपूर्ण दीड लाख रुपयांचे डिपॉझिट जप्त करण्याची अट अतिशय जाचक आहे. तसेच घरमालकाला पूर्वसूचनेशिवाय कधीही घरात येण्याचा अधिकार देणे तुमच्या खाजगीपणाच्या अधिकाराचा भंग करतो.',
      'hi-IN':
        'इस रेंट एग्रीमेंट में कई एकतरफा और जोखिम भरी शर्तें हैं। 11 महीने से पहले घर खाली करने पर पूरा डिपॉजिट जब्त करने की शर्त अनुचित है। बिना पूर्व सूचना मकान मालिक का कभी भी घर में घुसना आपकी निजता का उल्लंघन है।',
      'en-IN':
        'This rental agreement contains dangerous one-sided clauses. Unconditional forfeiture of the security deposit upon early exit is punitive, and unrestricted entry by the landlord violates your constitutional right to privacy.',
    },
    loan: {
      'mr-IN':
        'या कर्ज करारामध्ये आरबीआयच्या नियमांचे गंभीर उल्लंघन आहे. हप्ता उशिरा भरल्यास ३६% चक्रवाढ दंड व्याज लावणे आरबीआयच्या फेअर लेंडिंग नियमांनुसार बेकायदेशीर आहे. कोऱ्या सह्या केलेले धनादेश (Blank Cheques) देणे अतिशय धोकादायक असून त्यामुळे चेक बाऊन्सची खोटी केस होऊ शकते.',
      'hi-IN':
        'इस लोन एग्रीमेंट में कई छुपी हुई खतरनाक शर्तें हैं। ईएमआई लेट होने पर 36% चक्रवृद्धि दंड लगाना आरबीआई के 2023 के नियमों के खिलाफ है। बिना तारीख वाले खाली हस्ताक्षरित चेक देना बहुत बड़ा जोखिम है क्योंकि लेंडर इसका गलत इस्तेमाल कर सकता है।',
      'en-IN':
        'This loan agreement violates multiple RBI fair lending guidelines. Penal interest cannot be capitalized or compounded into principal, and handing over undated blank signed cheques carries extreme risk under Section 138.',
    },
    general: {
      'mr-IN':
        'हा दस्तऐवज पक्षांमधील कायदेशीर अधिकार आणि जबाबदाऱ्या निश्चित करतो. सही करण्यापूर्वी किंवा उत्तर देण्यापूर्वी एकतर्फी दंडाच्या अटी आणि करारातील बंधने तपासून घेणे आवश्यक आहे.',
      'hi-IN':
        'यह दस्तावेज पक्षों के बीच कानूनी अधिकारों और जिम्मेदारियों को तय करता है। हस्ताक्षर करने या जवाब देने से पहले एकतरफा जुर्माने की शर्तों और दायित्वों की जांच करना अनिवार्य है।',
      'en-IN':
        'This document outlines rights, obligations, and legal commitments between the parties under Indian law. Inspect unilateral penalty clauses, termination conditions, and dispute resolution venues before acting.',
    },
  };

  const categoryMap = table[category] || table.general;
  return categoryMap[lang] || categoryMap['hi-IN'] || categoryMap['en-IN'] || '';
}

// ========================================================
// Local Heuristic Parser (High-Fidelity Offline Engine)
// ========================================================
export function parseAndExplainNoticeLocally(
  noticeText: string,
  language: LanguageCode = 'hi-IN'
): NoticeExplanation {
  const lower = noticeText.toLowerCase();
  const isMarathi = language === 'mr-IN' || /आहे|नाही|केले|झाले|पाहिजे|घेतले|उतारा|जमीन|सातबारा|भाडे/i.test(noticeText);

  // Extract rupee amounts
  const rupeeMatch = noticeText.match(/(?:₹|Rs\.?|रु\.?)\s*([0-9,]+)/i);
  const claimedAmount = rupeeMatch ? rupeeMatch[0] : undefined;

  // 1. Traffic e-Challan / Motor Vehicle Penalty Notice (CRITICAL FIX FOR USER'S QUERY)
  if (
    lower.includes('चालान') ||
    lower.includes('चलान') ||
    lower.includes('challan') ||
    lower.includes('traffic') ||
    lower.includes('ट्रैफिक') ||
    lower.includes('ट्रॅफिक') ||
    lower.includes('वाहतूक') ||
    lower.includes('vehicle') ||
    lower.includes('वाहन') ||
    lower.includes('गाडी') ||
    lower.includes('गाड़ी') ||
    lower.includes('गाड़ी') ||
    lower.includes('rto') ||
    lower.includes('motor vehicle') ||
    lower.includes('mva') ||
    lower.includes('echallan') ||
    lower.includes('parivahan') ||
    lower.includes('स्पीड') ||
    lower.includes('speed') ||
    lower.includes('सिग्नल') ||
    lower.includes('हेल्मेट') ||
    lower.includes('helmet') ||
    lower.includes('लाइसेंस') ||
    lower.includes('license') ||
    lower.includes('फाइन') ||
    lower.includes('fine') ||
    lower.includes('penalty')
  ) {
    return {
      id: `notice-${Date.now()}`,
      title: 'Traffic e-Challan & Motor Vehicle Penalty Notice (ट्रैफिक ई-चालान व वाहन दंड)',
      noticeType: 'Traffic e-Challan & Statutory Notice u/s 133 Motor Vehicles Act',
      docCategory: 'notice',
      sender: 'Traffic Police Department / Transport RTO Enforcement Wing',
      recipient: 'Vehicle Registered Owner / Driver (You)',
      claimedAmount: claimedAmount || '₹1,000 - ₹3,000 (Statutory Compounding Fine)',
      statutoryDeadline: '60 Days on echallan.parivahan.gov.in before Virtual Court Referral',
      urgencyLevel: 'high',
      actsImplicated: [
        'Motor Vehicles Act, 1988 (Amended 2019) - Sections 133, 177, 183, 184, 185',
        'Central Motor Vehicles Rules, 1989',
        'Information Technology Act, 2000 (Section 65B for Automated Camera Evidence)',
      ],
      keyDemands: [
        'Verify and compound the recorded traffic violation on the official portal: echallan.parivahan.gov.in within 60 days.',
        'Clear outstanding traffic fines online via Netbanking / UPI to prevent RC blacklisting on the national Vahan system.',
        'Submit an online dispute/grievance on Parivahan or appear before the Virtual Traffic Court if vehicle identity or number plate is cloned.',
      ],
      plainLanguageSummary:
        'This is an official statutory traffic violation notice or e-challan issued under the Motor Vehicles Act, 1988. It specifies a recorded violation (such as overspeeding, jumping a red light, helmet/seatbelt lapse, or improper documentation). Under Indian law, you have 60 days to either pay the compounding fine online via the official Parivahan portal (echallan.parivahan.gov.in) or dispute it before the Virtual Court if the challan was wrongly issued.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('traffic', language),
      confusingClauses: [
        {
          clauseTitle: '60-Day Virtual Court Referral Window',
          originalSnippet: 'Failure to compound within 60 days causes electronic transmission to the Virtual Traffic Court (vcourts.gov.in).',
          plainMeaning: 'If you do not pay within 60 days, it is sent to the online Virtual Court where a Judicial Magistrate reviews the fine.',
          plainMeaningLocal: isMarathi
            ? '६० दिवसांत दंड न भरल्यास प्रकरण थेट व्हर्च्युअल ट्रॅफिक कोर्टात (Virtual Court) जाते, जिथे दंडाची रक्कम वाढू शकते.'
            : '60 दिनों में भुगतान न करने पर चालान वर्चुअल कोर्ट में स्थानांतरित हो जाता है जहां मजिस्ट्रेट द्वारा आदेश जारी होता है।',
          risk: 'caution',
        },
        {
          clauseTitle: 'Section 19 MVA - License Suspension Risk',
          originalSnippet: 'Dangerous driving, red light jumping, or repeat overspeeding empowers the licensing authority to disqualify the driver.',
          plainMeaning: 'Repeated or severe violations can lead to your driving license being suspended for 3 months by the RTO.',
          plainMeaningLocal: isMarathi
            ? 'वारंवार वेगमर्यादा तोडल्यास किंवा सिग्नल जंप केल्यास आरटीओ तुमचा ड्रायव्हिंग लायसन्स ३ महिन्यांसाठी निलंबित करू शकते.'
            : 'बार-बार तेज गति या लाल बत्ती पार करने पर आरटीओ द्वारा ड्राइविंग लाइसेंस 3 महीने के लिए निलंबित किया जा सकता है।',
          risk: 'danger',
        },
        {
          clauseTitle: 'Vehicle RC Blacklisting on Vahan Database',
          originalSnippet: 'Unpaid compounding amounts restrict subsequent transactions on Vahan portal.',
          plainMeaning: 'Unpaid challans block your ability to sell the vehicle, renew pollution (PUC), or transfer insurance.',
          plainMeaningLocal: isMarathi
            ? 'चलान न भरल्यास वाहन वाहक पोर्टलवर ब्लॉक केले जाते, ज्यामुळे गाडी विकणे किंवा फिटनेस/एनओसी काढणे अशक्य होते.'
            : 'चालान लंबित रहने पर वाहन पोर्टल पर आरसी ब्लॉक हो जाती है, जिससे एनओसी या फिटनेस रिन्यू नहीं हो पाता।',
          risk: 'danger',
        },
      ],
      potentialRisks: [
        'Suspension of Driving License under Section 19 of the Motor Vehicles Act for repeat offenses.',
        'Vehicle RC blacklisted on national Vahan system, blocking transfer of ownership and insurance renewal.',
        'Issuance of court summons or bailable warrants if Virtual Court proceedings are ignored.',
      ],
      yourObligations: [
        'Verify the camera photographic evidence on echallan.parivahan.gov.in to confirm your vehicle.',
        'Pay the statutory fine within the 60-day compounding window or file an online grievance.',
        'Carry physical or digital (DigiLocker / mParivahan) driving license and valid insurance papers.',
      ],
      whatHappensIfIgnored:
        'If ignored past 60 days, the challan is automatically transferred to the Virtual Traffic Court. Continued default triggers RC blacklisting on the national Vahan system, driving license suspension, and summons to appear before a Magistrate.',
      whatYouShouldDoNow: [
        'Log on to the official Parivahan portal: echallan.parivahan.gov.in using your vehicle registration number or challan number.',
        'Inspect the automated camera photograph to ensure the vehicle make and registration number match yours.',
        'If the challan is correct, pay the fine online to receive an official digital payment receipt (print a copy for vehicle records).',
        'If the challan is erroneous (fake plate or camera error), click "Grievance" on Parivahan or opt to contest before the Virtual Court.',
      ],
      whatYouShouldNeverDo: [
        'NEVER pay through unverified third-party SMS links or unknown APK apps; beware of cyber phishing frauds impersonating Parivahan.',
        'DO NOT ignore traffic challans assuming they will lapse; unresolved challans remain permanently active on the RTO database.',
      ],
      recommendedQuestionsForAdvocate: [
        'Can an erroneous speed camera e-challan be quashed in the Virtual Court without hiring an advocate?',
        'How can we report duplicate number plate misuse if another vehicle is generating fines on my registration number?',
      ],
      questionsBeforeSigning: [
        'Does the automated camera photo clearly show my vehicle, driver, and number plate at the recorded timestamp?',
        'Has the 60-day compounding window elapsed, requiring appearance or online plea in Virtual Court?',
      ],
    };
  }

  // 2. Consumer Protection & Defective Product/Service Notice
  if (
    lower.includes('consumer') ||
    lower.includes('ग्राहक') ||
    lower.includes('defect') ||
    lower.includes('खराबी') ||
    lower.includes('warranty') ||
    lower.includes('गारंटी') ||
    lower.includes('refund') ||
    lower.includes('वापसी') ||
    lower.includes('flipkart') ||
    lower.includes('amazon') ||
    lower.includes('deficiency') ||
    lower.includes('dcdrc')
  ) {
    return {
      id: `notice-${Date.now()}`,
      title: 'Consumer Protection Legal Notice (ग्राहक संरक्षण कायदेशीर नोटीस)',
      noticeType: 'Statutory Notice under Section 35 of Consumer Protection Act, 2019',
      docCategory: 'notice',
      sender: 'Aggrieved Consumer / Advocate on behalf of Consumer',
      recipient: 'Manufacturer / Seller / E-Commerce Platform',
      claimedAmount: claimedAmount || 'Refund of Purchase Price + Compensation',
      statutoryDeadline: '15 to 30 Days from receipt before Commission Filing',
      urgencyLevel: 'high',
      actsImplicated: [
        'Consumer Protection Act, 2019 - Sections 2(11), 35, 38 & 39',
        'Consumer Protection (E-Commerce) Rules, 2020',
        'Sale of Goods Act, 1930',
      ],
      keyDemands: [
        'Immediate refund of the full consideration paid or replacement with a brand new non-defective product.',
        'Reimbursement of repair expenses and compensation for mental harassment.',
        'Threat to file a formal complaint before the District Consumer Disputes Redressal Commission (DCDRC).',
      ],
      plainLanguageSummary:
        'This is a formal statutory notice sent to a seller, manufacturer, or service provider under the Consumer Protection Act, 2019. It alleges that the goods delivered were defective, substandard, or that services were deficient. Under Indian law, the recipient is given 15 to 30 days to resolve the grievance or face proceedings in the Consumer Commission.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('consumer', language),
      confusingClauses: [
        {
          clauseTitle: 'Section 35 Consumer Commission Jurisdiction',
          originalSnippet: 'Failing compliance, a formal complaint shall be instituted before the District Commission.',
          plainMeaning: 'Gives notice that the consumer will approach the government Consumer Court where company directors can be fined.',
          plainMeaningLocal: isMarathi
            ? 'तक्रार न सुटल्यास जिल्हा ग्राहक न्यायालयात केस दाखल केली जाईल, जिथे कंपनीवर दंड व भरपाई लादली जाऊ शकते.'
            : 'समाधान न होने पर जिला उपभोक्ता आयोग में केस दर्ज किया जाएगा जहां कंपनी पर जुर्माना लगाया जा सकता है।',
          risk: 'caution',
        },
      ],
      potentialRisks: [
        'Loss of warranty claims if original tax invoice, delivery receipts, or job sheets are misplaced.',
        'Limitation period expiry: Consumer cases must be filed within 2 years from the date the cause of action arose.',
      ],
      yourObligations: [
        'Preserve all invoices, warranty cards, service job cards, and WhatsApp/email communication trails.',
        'Provide a clear opportunity to inspect or repair before demanding full refund.',
      ],
      whatHappensIfIgnored:
        'If the opposite party ignores this notice, the consumer can file a complaint on the official e-Daakhil portal (edaakhil.nic.in) seeking full refund, interest, and punitive damages.',
      whatYouShouldDoNow: [
        'Preserve the original purchase invoice and service job sheets in PDF format.',
        'Draft and file a formal online complaint on the National Consumer Helpline (consumerhelpline.gov.in) or e-Daakhil portal.',
        'Consult an advocate to file before the District Consumer Disputes Redressal Commission.',
      ],
      whatYouShouldNeverDo: [
        'DO NOT hand over defective goods to technicians without obtaining a stamped and dated job receipt.',
        'DO NOT delay filing beyond the 2-year statutory limitation period.',
      ],
      recommendedQuestionsForAdvocate: [
        'Can we claim additional compensation for mental agony and litigation costs under Section 39 of CPA 2019?',
        'Can we file electronically through the national e-Daakhil portal without physical court appearance?',
      ],
      questionsBeforeSigning: [
        'Has the mandatory 15-day pre-litigation notice period expired?',
      ],
    };
  }

  // 3. Employment Contract & Service Bond
  if (
    lower.includes('employment') ||
    lower.includes('service agreement') ||
    lower.includes('bond') ||
    lower.includes('बॉण्ड') ||
    lower.includes('employee') ||
    lower.includes('नौकरी') ||
    lower.includes('non-compete')
  ) {
    return {
      id: `doc-${Date.now()}`,
      title: 'Employment Agreement with 2-Year Bond & Non-Compete (रोजगार करार व बॉण्ड विश्लेषण)',
      noticeType: 'Employment Contract & Restrictive Service Bond',
      docCategory: 'employment_contract',
      sender: 'Employer / Corporate HR',
      recipient: 'Employee / Candidate (You)',
      claimedAmount: claimedAmount || '₹3,00,000 (Bond Penalty)',
      statutoryDeadline: 'Prior to Signing / Notice Period (90 Days)',
      urgencyLevel: 'critical',
      actsImplicated: [
        'Indian Contract Act, 1872 - Section 27 (Agreement in restraint of trade is VOID)',
        'Payment of Wages Act, 1936',
        'Specific Relief Act, 1963',
      ],
      keyDemands: [
        'Mandatory 24 months commitment with ₹3 Lakh penalty on early exit.',
        '24 months post-employment non-compete restriction anywhere in India.',
        'Deposit of original educational certificates with HR.',
        'One-sided notice period (Company 24 hours vs Employee 90 days).',
      ],
      plainLanguageSummary:
        'This employment contract contains severe, highly one-sided restrictions. Under Section 27 of the Indian Contract Act, post-employment non-compete clauses are completely VOID and unenforceable in Indian courts. Furthermore, holding original certificates is illegal under AICTE/UGC guidelines, and employers can only claim actual proven training costs, not arbitrary penalties.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('employment', language),
      confusingClauses: [
        {
          clauseTitle: 'Clause 5: ₹3,00,000 Liquidated Damages for Early Exit',
          originalSnippet: 'Employee shall immediately pay the Company liquidated damages of ₹3,00,000 towards alleged training expenses.',
          plainMeaning: 'If you leave before 2 years, they claim you owe ₹3 Lakhs. However, Indian courts only allow recovery of actual verifiable training expenses, not punitive fines.',
          plainMeaningLocal: isMarathi
            ? '२ वर्षांपूर्वी नोकरी सोडल्यास ३ लाख दंड मागितला आहे. कोर्टाच्या निर्णयानुसार कंपनी फक्त प्रत्यक्ष झालेला खराखुरा ट्रेनिंग खर्च मागू शकते, असा अंदाजे दंड वसूल करता येत नाही.'
            : '2 साल से पहले छोड़ने पर 3 लाख रुपये का हर्जाना मांगा गया है। कानूनन कंपनी केवल वास्तविक ट्रेनिंग खर्च मांग सकती है, दंडात्मक रकम नहीं।',
          risk: 'danger',
        },
        {
          clauseTitle: 'Clause 9: 2-Year Post-Termination Non-Compete',
          originalSnippet: 'Employee shall not directly or indirectly accept employment with any firm, competitor, or client engaged in similar software development anywhere in India.',
          plainMeaning: 'Tells you that you cannot work in the software industry for 2 years after quitting. This is 100% UNCONSTITUTIONAL & VOID under Section 27.',
          plainMeaningLocal: isMarathi
            ? 'नोकरी सोडल्यावर २ वर्षे इतर कोणत्याही स्पर्धक सॉफ्टवेअर कंपनीत काम करण्यास बंदी. ही अट भारतीय कायद्यानुसार पूर्णपणे शून्य (Void) व बेकायदेशीर आहे.'
            : 'नौकरी छोड़ने के बाद 2 साल तक किसी भी सॉफ्टवेयर कंपनी में काम करने पर रोक। धारा 27 के तहत यह शर्त पूरी तरह शून्य और अमान्य है।',
          risk: 'danger',
        },
        {
          clauseTitle: 'Clause 16: Custody of Original Educational Certificates',
          originalSnippet: 'Employee agrees to deposit original Degree and 12th marksheets with HR custody during bond period.',
          plainMeaning: 'Holding original marksheets as collateral is considered unlawful coercion under Supreme Court guidelines.',
          plainMeaningLocal: isMarathi
            ? 'मूळ पदवी व मार्कशीट कंपनीकडे जमा ठेवण्याची अट. मूळ कागदपत्रे अडकवून ठेवणे बेकायदेशीर आहे; केवळ तपासणीसाठी दाखवणे पुरेसे असते.'
            : 'कंपनी के पास मूल डिग्रियां और अंकपत्र जमा रखना। मूल दस्तावेज बंधक रखना कानूनन अनुचित दबाव है।',
          risk: 'danger',
        },
      ],
      potentialRisks: [
        'Holding original certificates hostage when you want to resign.',
        'Threats of legal notices to recover arbitrary ₹3,00,000 training bond amount.',
        'Unbalanced notice periods (You must give 90 days, but they can fire you in 24 hours).',
      ],
      yourObligations: [
        'Perform software engineering services diligently during work hours.',
        'Maintain strict confidentiality of proprietary company source code and client data.',
        'Provide notice before resignation as agreed upon.',
      ],
      whatHappensIfIgnored:
        'If you sign this contract blindly, the employer may withhold your relieving letter, experience certificate, and final settlement salary if you decide to switch jobs early.',
      whatYouShouldDoNow: [
        'Politely request HR in writing to amend Clause 16: Offer self-attested photocopies instead of original certificates.',
        'Request mutual notice period parity (e.g. 30 days for both employer and employee).',
        'Ask for written itemization of any specialized training expenses before agreeing to bond repayment.',
      ],
      whatYouShouldNeverDo: [
        'NEVER hand over original degree certificates or marksheets to any private employer.',
        'DO NOT sign blank cheques or promissory notes for employment bonds.',
      ],
      recommendedQuestionsForAdvocate: [
        'Are service bonds enforceable if no special overseas training was provided?',
        'What remedy do I have if the company withholds my relieving letter upon resignation?',
      ],
      questionsBeforeSigning: [
        'Can Clause 16 be removed so I retain my original educational certificates and provide verified photocopies?',
        'Can the notice period be made reciprocal (30 days for both parties)?',
        'What exact formal training programs with certified costs justify the exit clause?',
      ],
    };
  }

  // 4. Rental / Leave & License Agreement
  if (
    lower.includes('license agreement') ||
    lower.includes('lease') ||
    lower.includes('licensor') ||
    lower.includes('licensee') ||
    lower.includes('lock-in') ||
    lower.includes('भाडेकरार') ||
    lower.includes('घरमालक') ||
    lower.includes('किराया')
  ) {
    return {
      id: `doc-${Date.now()}`,
      title: 'Residential Rental Agreement with 11-Month Lock-in (भाडेकरार व अटींचे विश्लेषण)',
      noticeType: 'Residential Leave & License Agreement (Draft)',
      docCategory: 'rental_agreement',
      sender: 'Licensor / Landlord',
      recipient: 'Licensee / Tenant (You)',
      claimedAmount: claimedAmount || '₹1,50,000 (Deposit) / ₹28,000 (Rent)',
      statutoryDeadline: 'Before Signing / 30 Days Notice',
      urgencyLevel: 'high',
      actsImplicated: [
        'Transfer of Property Act, 1882',
        'Maharashtra Rent Control Act, 1999 (or State Rent Control Act)',
        'Indian Contract Act, 1872',
      ],
      keyDemands: [
        '₹1,50,000 security deposit subject to strict 11-month non-refundable lock-in.',
        'Landlord right to enter at any hour without prior notice.',
        'Liquidated penalty of ₹2,500/day for overstaying notice.',
        'Tenant forced to bear major structural and plumbing repairs.',
      ],
      plainLanguageSummary:
        'This rental agreement contains dangerous clauses that heavily favor the landlord. Forfeiting the entire ₹1,50,000 deposit upon early exit without actual damages is arbitrary. Unrestricted entry by the landlord violates your constitutional right to privacy and peaceful possession. Structural building repairs are the statutory responsibility of the owner, not the licensee.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('rental', language),
      confusingClauses: [
        {
          clauseTitle: 'Clause 4: Complete Forfeiture of Security Deposit on Early Exit',
          originalSnippet: 'If the Licensee vacates prior to the expiry of 11 months, the entire security deposit shall stand forfeited unconditionally.',
          plainMeaning: 'If you have to relocate for work after 6 months, the landlord takes your entire deposit. In law, landlords can only deduct actual unpaid rent or physical damage.',
          plainMeaningLocal: isMarathi
            ? 'नोकरी बदलल्यामुळे किंवा अडचणीमुळे ११ महिन्यांपूर्वी घर सोडल्यास संपूर्ण डिपॉझिट जप्त होईल. कायद्यानुसार घरमालक केवळ न भरलेले भाडे किंवा प्रत्यक्ष नुकसानच वजा करू शकतो.'
            : 'समय से पहले घर खाली करने पर पूरा डिपॉजिट जब्त कर लिया जाएगा। कानूनन मकान मालिक केवल वास्तविक बकाया किराया या क्षति ही काट सकता है।',
          risk: 'danger',
        },
        {
          clauseTitle: 'Clause 7: Unrestricted Landlord Entry at Any Hour Without Notice',
          originalSnippet: 'Licensor shall have unrestricted right to enter premises at any hour of day or night without prior notice.',
          plainMeaning: 'Landlord can enter your home whenever they want. Under standard tenancy law, landlords must give at least 24 hours prior written notice during reasonable daytime hours.',
          plainMeaningLocal: isMarathi
            ? 'घरमालक कोणत्याही वेळी विनासूचना घरात येऊ शकतो. हे पूर्णपणे अयोग्य असून भाडेकराराच्या काळात किमान २४ तास आधी पूर्वसूचना देणे आवश्यक असावे.'
            : 'मकान मालिक बिना बताए कभी भी घर आ सकता है। कानूनन कम से कम 24 घंटे की पूर्व सूचना और उचित समय ही तय होना चाहिए।',
          risk: 'danger',
        },
      ],
      potentialRisks: [
        'Losing your entire security deposit if your job transfers before 11 months.',
        'Invasion of privacy from unannounced landlord inspections.',
        'Exorbitant daily penalty during move-out delays.',
      ],
      yourObligations: [
        'Pay monthly license compensation on or before the agreed date.',
        'Use the flat solely for peaceful residential family purposes.',
        'Maintain the interior furniture and minor day-to-day fixtures in good working order.',
      ],
      whatHappensIfIgnored:
        'If signed without revision, you give the owner legal leverage to withhold your deposit and impose arbitrary repair costs when vacating.',
      whatYouShouldDoNow: [
        'Negotiate a 1-month mutual notice period with reasonable 1-month rent deduction instead of complete deposit forfeiture.',
        'Amend Clause 7 to mandate: "With at least 24 hours prior written notice during reasonable daytime hours (9 AM - 7 PM)."',
        'Clarify that structural repairs exceeding ₹1,000 are the Licensor’s responsibility.',
      ],
      whatYouShouldNeverDo: [
        'DO NOT pay cash deposits without a signed bank stamped receipt or online RTGS trail.',
        'DO NOT move into unregistered premises without a registered Leave & License agreement.',
      ],
      recommendedQuestionsForAdvocate: [
        'Is an 11-month lock-in enforceable under the State Rent Control Act?',
        'How do we ensure prompt deposit refund on the day keys are handed back?',
      ],
      questionsBeforeSigning: [
        'Can we modify the exit clause so that if I relocate for work, I only forfeit 1 month rent with a 30-day notice?',
        'Can the contract mandate 24 hours prior written notice before any owner inspection?',
      ],
    };
  }

  // 5. Personal Loan / NBFC Financing Agreement
  if (
    lower.includes('loan') ||
    lower.includes('कर्ज') ||
    lower.includes('borrower') ||
    lower.includes('lender') ||
    lower.includes('nbfc') ||
    lower.includes('foreclosure') ||
    lower.includes('penal interest')
  ) {
    return {
      id: `doc-${Date.now()}`,
      title: 'Unsecured Loan Facility Agreement with Penal Traps (कर्ज करार व छुपे व्याज विश्लेषण)',
      noticeType: 'Personal / Consumer Loan Facility Agreement',
      docCategory: 'loan_agreement',
      sender: 'Lending NBFC / Private Financer',
      recipient: 'Borrower (You)',
      claimedAmount: claimedAmount || '₹2,00,000 Principal',
      statutoryDeadline: 'Before Disbursal / Monthly EMI Date',
      urgencyLevel: 'critical',
      actsImplicated: [
        'RBI Master Directions on Fair Practices Code for NBFCs, 2016',
        'RBI Circular on Fair Lending Practice - Penal Charges in Loan Accounts, 2023',
        'Section 138 Negotiable Instruments Act',
      ],
      keyDemands: [
        '36% compound annual penal interest on any single installment delay.',
        'Delivery of 6 blank undated signed security cheques.',
        '6% foreclosure charges for early repayment.',
        'Waiver of all statutory arbitration and pre-sale notices.',
      ],
      plainLanguageSummary:
        'This loan agreement violates multiple RBI regulatory mandates. Under RBI’s 2023 guidelines on Penal Charges, lenders CANNOT capitalize or compound penal charges into interest; penalties can only be reasonable standalone operational fees. Handing over blank signed cheques exposes you to criminal Section 138 cheque bounce proceedings if the lender deposits arbitrary amounts.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('loan', language),
      confusingClauses: [
        {
          clauseTitle: 'Clause 6: 3% Per Month (36% p.a.) Compounded Penal Interest',
          originalSnippet: 'Borrower shall be liable to pay penal interest calculated at the rate of 3% per month compounded on total balance.',
          plainMeaning: 'If you miss one EMI, they charge 36% compounded interest on the entire outstanding loan. RBI strictly bans compounding penal charges.',
          plainMeaningLocal: isMarathi
            ? 'एक हप्ता चुकला तरी संपूर्ण कर्जावर ३६% चक्रवाढ व्याज आकारले जाईल. आरबीआयने दंड व्याजावर व्याज आकारण्यावर पूर्ण बंदी घातली आहे.'
            : 'एक किस्त चूकने पर भी पूरे कर्ज पर 36% चक्रवृद्धि ब्याज। आरबीआई ने पेनल चार्ज पर दोबारा ब्याज लगाने पर पूर्ण प्रतिबंध लगाया हुआ है।',
          risk: 'danger',
        },
      ],
      potentialRisks: [
        'Spiral of debt due to compounding 36% default penalties.',
        'Misuse of blank signed cheques to initiate criminal cases.',
        'High barriers to early loan closure.',
      ],
      yourObligations: [
        'Pay monthly EMI on the scheduled due date via NACH / e-mandate.',
        'Maintain sufficient balance in the designated bank account on auto-debit dates.',
      ],
      whatHappensIfIgnored:
        'You risk being trapped in aggressive compounding charges and facing criminal court summons if blank cheques are deposited.',
      whatYouShouldDoNow: [
        'Refuse to provide blank signed cheques; offer electronic NACH auto-debit mandate instead.',
        'Demand a Key Fact Statement (KFS) showing the Annual Percentage Rate (APR) and clear breakout of all charges as mandated by RBI.',
        'Verify whether the lender is a genuine RBI-registered NBFC on the rbi.org.in portal.',
      ],
      whatYouShouldNeverDo: [
        'NEVER hand over undated blank signed cheques to loan recovery agents or DSA brokers.',
        'DO NOT sign documents that waive your statutory dispute rights.',
      ],
      recommendedQuestionsForAdvocate: [
        'Does the 36% penal interest clause violate the RBI 2023 circular on Fair Lending?',
        'Can a lender file Section 138 on security cheques where consideration is disputed?',
      ],
      questionsBeforeSigning: [
        'Can I provide an e-NACH mandate instead of blank physical cheques for monthly repayment?',
        'What is the all-inclusive Annual Percentage Rate (APR) clearly stated in the Key Fact Statement (KFS)?',
      ],
    };
  }

  // 6. Section 138 NI Act Cheque Dishonour Notice
  if (lower.includes('138') || lower.includes('cheque') || lower.includes('negotiable') || lower.includes('चेक')) {
    return {
      id: `notice-${Date.now()}`,
      title: 'Cheque Dishonour Statutory Notice (धारा 138 एनआई एक्ट)',
      noticeType: 'Statutory Demand Notice under Section 138 Negotiable Instruments Act, 1881',
      docCategory: 'notice',
      sender: 'Advocate on behalf of Creditor / Payee',
      recipient: 'Cheque Drawer (You / Accused)',
      claimedAmount: claimedAmount || '₹3,50,000',
      statutoryDeadline: '15 Days strictly from receipt date',
      urgencyLevel: 'critical',
      actsImplicated: ['Negotiable Instruments Act, 1881 - Section 138, 141 & 142'],
      keyDemands: [
        `Pay the claimed cheque amount of ${claimedAmount || 'stated sum'} within 15 days.`,
        'Proof of payment or formal settlement.',
        'Threat to file criminal complaint in Magistrates Court if unpaid.',
      ],
      plainLanguageSummary:
        'This is a formal statutory notice sent before filing a criminal cheque bounce case in court. The sender claims that a cheque signed by you bounced due to insufficient funds. By Indian law, you have 15 days from the day you received this notice to either pay the amount or reply through an advocate.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('cheque', language),
      confusingClauses: [
        {
          clauseTitle: 'Statutory 15-Day Demand under Proviso (b) to Section 138',
          originalSnippet: 'You are called upon to remit the said sum within 15 days of receipt, failing which criminal prosecution shall be initiated.',
          plainMeaning: 'You have exactly 15 days from physical post delivery. No criminal case can be filed against you before this 15-day period ends.',
          plainMeaningLocal: isMarathi
            ? 'नोटीस हातात पडल्यापासून १५ दिवसांची मुदत. ही मुदत संपल्याशिवाय समोरची व्यक्ती कोर्टात केस करू शकत नाही.'
            : 'नोटिस मिलने की तारीख से ठीक 15 दिन। इस अवधि से पहले कोई कोर्ट केस नहीं किया जा सकता।',
          risk: 'danger',
        },
      ],
      potentialRisks: [
        'Non-appearance in court after summons can lead to bailable / non-bailable warrants.',
        'Adverse inference if no formal legal reply is dispatched within 15 days.',
      ],
      yourObligations: [
        'Verify bank dishonour memos and debt genuineness.',
        'Send an official reply through an advocate if the debt is false or disputed.',
      ],
      whatHappensIfIgnored:
        'If you ignore this notice for 15 days, the sender gains the legal right to file a criminal complaint before the Metropolitan Magistrate within the next 30 days.',
      whatYouShouldDoNow: [
        'Check the postal delivery receipt and note down the exact date you received this notice.',
        'Verify your bank statement to see if the cheque really bounced.',
        'Consult an Advocate immediately to send a formal legal reply within 15 days.',
      ],
      whatYouShouldNeverDo: [
        'DO NOT ignore the notice or throw away the postal envelope.',
        'DO NOT sign any blank stamp paper or give fresh blank cheques.',
      ],
      recommendedQuestionsForAdvocate: [
        'Can we raise the defense of security cheque or absence of legally enforceable debt?',
        'Was the notice served within 30 days of the bank return memo as mandated by law?',
      ],
      questionsBeforeSigning: [
        'Can we propose mediation or installment settlement before court filing?',
      ],
    };
  }

  // 7. Tenancy Eviction Notice
  if (lower.includes('106') || lower.includes('eviction') || lower.includes('vacate') || lower.includes('quit') || lower.includes('घर रिकामे')) {
    return {
      id: `notice-${Date.now()}`,
      title: 'Tenancy Termination & Eviction Notice (भाडेकरू निष्कासन नोटीस)',
      noticeType: 'Termination of Tenancy Notice under Section 106 Transfer of Property Act / Rent Control',
      docCategory: 'notice',
      sender: 'Landlord / Property Owner via Advocate',
      recipient: 'Tenant / Licensee (You)',
      claimedAmount: claimedAmount || 'Arrears of Rent',
      statutoryDeadline: '30 Days from date of receipt',
      urgencyLevel: 'high',
      actsImplicated: ['Transfer of Property Act, 1882 - Section 106', 'State Rent Control Act / Leave & License Rules'],
      keyDemands: [
        'Vacate and hand over peaceful possession of the premises.',
        'Clear pending rent arrears and utility bills.',
      ],
      plainLanguageSummary:
        'Your landlord has sent a notice stating they want to end your tenancy and want you to vacate the property, usually within 15 to 30 days. Under Indian law, a landlord cannot physically throw your belongings or lock you out without a formal eviction decree from the competent civil or rent court.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('eviction', language),
      confusingClauses: [],
      potentialRisks: [
        'Forfeiture of tenancy protection if rent is unpaid after notice.',
        'Eviction lawsuit in Small Causes Court if premises not vacated.',
      ],
      yourObligations: [
        'Continue regular rent payments directly to bank account.',
        'Maintain the property without damaging fixtures.',
      ],
      whatHappensIfIgnored:
        'If unaddressed, the landlord can file an eviction suit before the Small Causes Court seeking possession, arrears, and mesne profits.',
      whatYouShouldDoNow: [
        'Check your written rent agreement to verify the notice clause and lock-in period.',
        'Gather all UPI receipts and bank statements proving rent payments.',
        'Respond through an advocate requesting deposit reconciliation.',
      ],
      whatYouShouldNeverDo: [
        'DO NOT stop paying current monthly rent, as non-payment weakens your legal protection.',
        'DO NOT vacate without obtaining a signed handover panchnama and refund of security deposit.',
      ],
      recommendedQuestionsForAdvocate: [
        'Does the State Rent Control Act protect my possession?',
        'Can the landlord adjust the pending dues against my security deposit?',
      ],
      questionsBeforeSigning: [
        'How long will a formal eviction suit take if we contest it?',
      ],
    };
  }

  // 8. Section 41A Police Summons
  if (lower.includes('41a') || lower.includes('bnss') || lower.includes('police') || lower.includes('पोलीस') || lower.includes('fir') || lower.includes('investigation')) {
    return {
      id: `notice-${Date.now()}`,
      title: 'Notice to Join Police Investigation (धारा 41A CrPC / 35(3) BNSS)',
      noticeType: 'Section 41A CrPC / Section 35(3) BNSS Police Appearance Notice',
      docCategory: 'notice',
      sender: 'Investigating Officer / Police Station',
      recipient: 'You / Recipient',
      claimedAmount: claimedAmount || 'Specified claim',
      statutoryDeadline: 'Designated date & time in notice',
      urgencyLevel: 'critical',
      actsImplicated: ['Bharatiya Nagarik Suraksha Sanhita, 2023 / CrPC', 'Arnesh Kumar v. State of Bihar Guidelines'],
      keyDemands: [
        'Appear before the Investigating Officer on the designated date and time.',
        'Produce relevant transaction records, mobile messages, and bank statements.',
      ],
      plainLanguageSummary:
        'This is an official notice to join an investigation. It is NOT an arrest warrant. By Supreme Court guidelines (Arnesh Kumar), police issue this notice for offenses punishable with up to 7 years imprisonment so you can explain your side without immediate arrest.',
      plainLanguageSummaryLocal: getNoticeIndicExplanation('police', language),
      confusingClauses: [],
      potentialRisks: [
        'Willful non-attendance empowers the police to seek an arrest warrant from the Magistrate.',
        'Making verbal contradictory statements without consulting counsel.',
      ],
      yourObligations: [
        'Attend on the scheduled date and cooperate with the investigation.',
        'Provide truthful statements and identity proofs.',
      ],
      whatHappensIfIgnored:
        'Failure to comply with a 41A notice allows the police officer to arrest you for non-compliance with the permission of a Magistrate.',
      whatYouShouldDoNow: [
        'Take this notice to a Criminal Defense Advocate immediately.',
        'Prepare a written statement answering allegations truthfully.',
        'Obtain a stamped receiving acknowledgement from the police station upon attendance.',
      ],
      whatYouShouldNeverDo: [
        'DO NOT switch off your phone or evade summons.',
        'DO NOT sign blank papers or confessional memos inside the police station.',
      ],
      recommendedQuestionsForAdvocate: [
        'Do we need to apply for anticipatory bail under Section 438 CrPC / 482 BNSS?',
        'Can my advocate accompany me during the statement recording?',
      ],
      questionsBeforeSigning: [
        'Is the alleged offense bailable or non-bailable?',
      ],
    };
  }

  // 9. Dynamic Heuristic Fallback (Extracts actual user text rather than hardcoding)
  const firstLine = noticeText.trim().split('\n')[0].replace(/^#+\s*/, '').slice(0, 70);
  const title = firstLine.length > 5 ? `${firstLine} (विश्लेषण)` : 'Legal Document & Notice Analysis (कायदेशीर दस्तऐवज विश्लेषण)';

  return {
    id: `doc-${Date.now()}`,
    title,
    noticeType: 'Legal Communication & Statutory Document',
    docCategory: 'commercial_contract',
    sender: 'Opposing Party / Issuing Authority',
    recipient: 'You / Recipient',
    claimedAmount: claimedAmount || 'Subject to document terms',
    statutoryDeadline: 'Verify designated response window in text',
    urgencyLevel: 'high',
    actsImplicated: [
      'Indian Contract Act, 1872',
      'Bharatiya Nagarik Suraksha Sanhita, 2023 / CPC',
      'Specific Relief Act, 1963',
    ],
    keyDemands: [
      'Compliance with terms, covenants, or demands specified in the document.',
      'Dispatch of formal written reply through an enrolled advocate before limitation expires.',
    ],
    plainLanguageSummary:
      'This document outlines legal rights, obligations, and demands under Indian law. It is critical to inspect unilateral penalty clauses, termination conditions, and dispute resolution venues before signing or replying.',
    plainLanguageSummaryLocal: getNoticeIndicExplanation('general', language),
    confusingClauses: [],
    potentialRisks: [
      'Unbalanced clauses or one-sided liability favoring the issuing party.',
      'Adverse legal inference if statutory time windows for response expire without reply.',
    ],
    yourObligations: [
      'Verify all factual statements, amounts, and referenced receipts before taking action.',
    ],
    whatHappensIfIgnored:
      'Inaction may lead to forfeiture of legal defenses or initiation of court proceedings by the opposing party.',
    whatYouShouldDoNow: [
      'Have an advocate review all clauses and statutory dates.',
      'Preserve all postal envelopes, tracking receipts, and supporting evidence.',
    ],
    whatYouShouldNeverDo: [
      'DO NOT sign or reply under duress, hurry, or verbal assurances not written in the contract.',
    ],
    recommendedQuestionsForAdvocate: [
      'What is the exact limitation period for responding to this legal communication?',
      'Can we initiate mediation or settlement before formal court filing?',
    ],
    questionsBeforeSigning: [
      'What are the exact penalty consequences if this agreement is terminated early?',
    ],
  };
}

// ========================================================
// LLM AI Document & Notice Analyzer (Groq + Gemini Multi-Model)
// ========================================================

function normalizeNoticeExplanation(
  raw: any,
  originalText: string,
  lang: LanguageCode
): NoticeExplanation {
  const fallback = parseAndExplainNoticeLocally(originalText, lang);

  return {
    id: raw?.id || `notice-${Date.now()}`,
    title: raw?.title || fallback.title,
    noticeType: raw?.noticeType || fallback.noticeType,
    sender: raw?.sender || fallback.sender,
    recipient: raw?.recipient || fallback.recipient,
    dateOfNotice: raw?.dateOfNotice || fallback.dateOfNotice,
    claimedAmount: raw?.claimedAmount || fallback.claimedAmount,
    statutoryDeadline: raw?.statutoryDeadline || fallback.statutoryDeadline,
    urgencyLevel: ['critical', 'high', 'medium'].includes(raw?.urgencyLevel)
      ? raw.urgencyLevel
      : fallback.urgencyLevel,
    actsImplicated: Array.isArray(raw?.actsImplicated) && raw.actsImplicated.length > 0
      ? raw.actsImplicated
      : fallback.actsImplicated,
    keyDemands: Array.isArray(raw?.keyDemands) && raw.keyDemands.length > 0
      ? raw.keyDemands
      : fallback.keyDemands,
    plainLanguageSummary: raw?.plainLanguageSummary || fallback.plainLanguageSummary,
    plainLanguageSummaryLocal: raw?.plainLanguageSummaryLocal || fallback.plainLanguageSummaryLocal,
    confusingClauses: Array.isArray(raw?.confusingClauses) && raw.confusingClauses.length > 0
      ? raw.confusingClauses.map((c: any) => ({
          clauseTitle: c?.clauseTitle || 'Critical Clause',
          originalSnippet: c?.originalSnippet || '',
          plainMeaning: c?.plainMeaning || '',
          plainMeaningLocal: c?.plainMeaningLocal || c?.plainMeaning || '',
          risk: ['danger', 'caution', 'ok'].includes(c?.risk) ? c.risk : 'caution',
        }))
      : fallback.confusingClauses,
    potentialRisks: Array.isArray(raw?.potentialRisks) && raw.potentialRisks.length > 0
      ? raw.potentialRisks
      : fallback.potentialRisks,
    yourObligations: Array.isArray(raw?.yourObligations) && raw.yourObligations.length > 0
      ? raw.yourObligations
      : fallback.yourObligations,
    whatHappensIfIgnored: raw?.whatHappensIfIgnored || fallback.whatHappensIfIgnored,
    whatYouShouldDoNow: Array.isArray(raw?.whatYouShouldDoNow) && raw.whatYouShouldDoNow.length > 0
      ? raw.whatYouShouldDoNow
      : fallback.whatYouShouldDoNow,
    whatYouShouldNeverDo: Array.isArray(raw?.whatYouShouldNeverDo) && raw.whatYouShouldNeverDo.length > 0
      ? raw.whatYouShouldNeverDo
      : fallback.whatYouShouldNeverDo,
    recommendedQuestionsForAdvocate: Array.isArray(raw?.recommendedQuestionsForAdvocate) && raw.recommendedQuestionsForAdvocate.length > 0
      ? raw.recommendedQuestionsForAdvocate
      : fallback.recommendedQuestionsForAdvocate,
    questionsBeforeSigning: Array.isArray(raw?.questionsBeforeSigning) && raw.questionsBeforeSigning.length > 0
      ? raw.questionsBeforeSigning
      : fallback.questionsBeforeSigning,
    docCategory: raw?.docCategory || fallback.docCategory,
  };
}

function buildNoticePrompt(text: string, lang: LanguageCode): string {
  const meta = getLanguageMeta(lang);
  const langLabel = meta?.label || 'Hindi';

  return `You are NyayaPath (न्यायपथ), a Senior Indian Legal Advocate and Document Guardian.
The user has provided a legal notice, contract, traffic challan, court summons, or citizen query.

USER'S DOCUMENT / QUERY:
"""${text}"""

REQUESTED LANGUAGE FOR CITIZEN EXPLANATION: ${lang} (${langLabel})

Analyze this document strictly according to Indian Law:
- If the document is about a Traffic Challan / Motor Vehicle e-Challan / fine (e.g., "मुझे चालान काटना है", speeding, signal jump, or RTO notice):
  Accurately categorize as Traffic e-Challan under Motor Vehicles Act, 1988 (Amended 2019) Sections 133, 177, 183, 184. Explain the official Parivahan portal (echallan.parivahan.gov.in), 60-day payment timeline, Virtual Court (vcourts.gov.in) contestation, and license suspension / RC blacklisting risks.
- If it is a Cheque bounce notice: Analyze under Section 138 of Negotiable Instruments Act (15-day demand period).
- If it is a Consumer dispute: Analyze under Consumer Protection Act, 2019 (Section 35 DCDRC).
- If it is a Police appearance notice: Analyze under Section 41A CrPC / 35(3) BNSS.
- If it is a Tenancy eviction notice: Analyze under Section 106 Transfer of Property Act / Rent Control.
- If it is an Employment contract / bond: Analyze under Section 27 Indian Contract Act (non-compete is void in India).
- If it is a Loan agreement: Analyze under RBI Fair Lending Guidelines 2023 and Section 138 caution.

OUTPUT STRICTLY VALID JSON matching this schema:
{
  "id": "notice-123",
  "title": "Clear document title (e.g. Traffic e-Challan & Penalty Notice / Cheque Dishonour Notice)",
  "noticeType": "Exact statutory notice or agreement category",
  "sender": "Issuing authority or sender",
  "recipient": "Addressee (You / Recipient)",
  "dateOfNotice": "Extracted date or 'Recent'",
  "claimedAmount": "Extracted fine/penalty or consideration with ₹ symbol",
  "statutoryDeadline": "Exact timeline (e.g. '60 Days via echallan.parivahan.gov.in' or '15 Days from receipt')",
  "urgencyLevel": "critical" | "high" | "medium",
  "actsImplicated": ["Indian Act 1", "Indian Act 2"],
  "keyDemands": ["Key Demand 1", "Key Demand 2"],
  "plainLanguageSummary": "2-3 clear sentences in English explaining what this document is demanding",
  "plainLanguageSummaryLocal": "2-3 clear sentences natively written in ${langLabel} explaining the document to an everyday Indian citizen",
  "confusingClauses": [
    {
      "clauseTitle": "Clause or Section name",
      "originalSnippet": "Exact phrase from the text or rule",
      "plainMeaning": "What this means in plain English without jargon",
      "plainMeaningLocal": "What this means in ${langLabel}",
      "risk": "danger" | "caution" | "ok"
    }
  ],
  "potentialRisks": ["Risk 1", "Risk 2"],
  "yourObligations": ["Obligation 1", "Obligation 2"],
  "whatHappensIfIgnored": "Statutory consequences under Indian law if ignored",
  "whatYouShouldDoNow": ["Step 1", "Step 2", "Step 3"],
  "whatYouShouldNeverDo": ["Mistake 1", "Mistake 2"],
  "recommendedQuestionsForAdvocate": ["Question 1", "Question 2"],
  "questionsBeforeSigning": ["Question 1", "Question 2"]
}`;
}

export async function explainNoticeWithAI(params: {
  text: string;
  language?: LanguageCode;
  apiKey?: string;
  groqApiKey?: string;
}): Promise<NoticeExplanation> {
  const { text, language = 'hi-IN', apiKey, groqApiKey } = params;
  const userText = text.trim();

  const geminiKey = apiKey?.trim() || process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  const groqKey = groqApiKey?.trim() || process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || '';

  // 1. Try Gemini if key is available
  if (geminiKey) {
    const models = ['gemini-2.0-flash', 'gemini-1.5-flash'];
    for (const model of models) {
      try {
        const prompt = buildNoticePrompt(userText, language);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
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

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText.replace(/```json|```/g, '').trim());
            return normalizeNoticeExplanation(parsed, userText, language);
          }
        }
      } catch (err) {
        console.warn(`Gemini model ${model} for notice failed:`, err);
      }
    }
  }

  // 2. Try Groq with active chat models (openai/gpt-oss-120b, qwen/qwen3.8-27b, openai/gpt-oss-20b)
  if (groqKey) {
    const groqModels = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
    for (const model of groqModels) {
      try {
        const prompt = buildNoticePrompt(userText, language);
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content:
                  'You are NyayaPath, a Senior Indian Legal Advocate. Output strictly valid JSON conforming to the requested schema.',
              },
              { role: 'user', content: prompt },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.1,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
            return normalizeNoticeExplanation(parsed, userText, language);
          }
        }
      } catch (err) {
        console.warn(`Groq model ${model} for notice failed:`, err);
      }
    }
  }

  // 3. Try Pollinations Free Cloud LLM
  try {
    const prompt = buildNoticePrompt(userText, language);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch('https://text.pollinations.ai/openai/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: 'You are an Indian Legal Notice Specialist. Output strictly valid JSON.' },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
        return normalizeNoticeExplanation(parsed, userText, language);
      }
    }
  } catch {
    // Pollinations timeout or error, proceed to local heuristic engine
  }

  // 4. Robust Local Heuristic Engine Fallback
  return parseAndExplainNoticeLocally(userText, language);
}

// ========================================================
// Lawyer Meeting Prep Kit Engine
// ========================================================
export function generateLawyerPrepKit(
  problemSummary: string,
  caseType: CaseType = 'property_dispute',
  language: LanguageCode = 'hi-IN'
): LawyerMeetingPrepKit {
  const lower = problemSummary.toLowerCase();

  const isTraffic =
    caseType === 'traffic' ||
    lower.includes('challan') ||
    lower.includes('चालान') ||
    lower.includes('चलान') ||
    lower.includes('traffic') ||
    lower.includes('ट्रैफिक') ||
    lower.includes('वाहतूक') ||
    lower.includes('motor vehicle') ||
    lower.includes('rto');

  const isCheque =
    caseType === 'cheque_bounce' ||
    lower.includes('cheque') ||
    lower.includes('चेक') ||
    lower.includes('138') ||
    lower.includes('dishonour');

  const isConsumer =
    caseType === 'consumer' ||
    lower.includes('consumer') ||
    lower.includes('ग्राहक') ||
    lower.includes('defect') ||
    lower.includes('खराबी') ||
    lower.includes('warranty') ||
    lower.includes('refund');

  const isCriminal =
    caseType === 'criminal' ||
    lower.includes('police') ||
    lower.includes('पोलीस') ||
    lower.includes('bail') ||
    lower.includes('जमानत') ||
    lower.includes('fir') ||
    lower.includes('41a') ||
    lower.includes('arrest');

  const isFamily =
    caseType === 'family' ||
    lower.includes('divorce') ||
    lower.includes('तलाक') ||
    lower.includes('घटस्फोट') ||
    lower.includes('maintenance') ||
    lower.includes('कौटुंबिक') ||
    lower.includes('domestic violence');

  const isCommercial =
    caseType === 'commercial' ||
    lower.includes('recovery') ||
    lower.includes('वसूली') ||
    lower.includes('dues') ||
    lower.includes('invoice') ||
    lower.includes('debt');

  // 1. Traffic e-Challan / Motor Vehicle Prep Kit
  if (isTraffic) {
    return {
      caseTitle: 'Traffic e-Challan & Virtual Court Preparation Kit (ट्रैफिक चालान व कोर्ट तैयारी)',
      caseType: 'traffic',
      summaryInPlainWords:
        'Disputing or compounding automated traffic camera e-challan under the Motor Vehicles Act, 1988 before Virtual Court or Lok Adalat.',
      keyQuestionsToAskLawyer: [
        {
          question: 'Can this incorrect speed camera / red-light challan be quashed in the Virtual Court without physical appearance?',
          questionHindiOrMarathi: 'क्या गलत कटे हुए ई-चालान को वर्चुअल कोर्ट में बिना व्यक्तिगत पेशी के रद्द करवाया जा सकता है?',
          whyThisMatters: 'Virtual Courts allow contesting automated challans online without visiting court.',
        },
        {
          question: 'What evidence is needed if another vehicle is using a fake/cloned number plate matching mine?',
          questionHindiOrMarathi: 'अगर कोई दूसरी गाड़ी मेरी फर्जी नंबर प्लेट लगाकर चालान कटवा रही है तो क्या सबूत देने होंगे?',
          whyThisMatters: 'Protects you from criminal liability for accidents or violations committed by cloned vehicles.',
        },
        {
          question: 'Can outstanding challans be settled with a reduced penalty during the National Lok Adalat?',
          questionHindiOrMarathi: 'क्या राष्ट्रीय लोक अदालत में पुराने चालान भारी छूट के साथ निपटाए जा सकते हैं?',
          whyThisMatters: 'National Lok Adalats regularly offer significant compounding fee waivers on pending traffic fines.',
        },
      ],
      documentsToCarry: [
        { name: 'Vehicle Registration Certificate (RC) Smart Card copy', mandatory: true, whyNeeded: 'Proof of lawful ownership' },
        { name: 'Official e-Challan printout with CCTV photographic frame from echallan.parivahan.gov.in', mandatory: true, whyNeeded: 'Primary evidence of disputed charge' },
        { name: 'Valid Pollution Under Control Certificate (PUCC)', mandatory: true, whyNeeded: 'Demonstrating regulatory compliance' },
        { name: 'Valid Motor Insurance Policy Certificate', mandatory: true, whyNeeded: 'Preventing compounding insurance penalty' },
        { name: 'GPS logs, toll receipts, or Fastag transaction trail', mandatory: false, whyNeeded: 'Alibi proof if vehicle was elsewhere' },
      ],
      stepByStepActionPlan: [
        {
          phase: 'Phase 1: Verification & Online Grievance (Days 1 to 5)',
          timeline: 'Immediate',
          actions: [
            'Download challan copy and camera frame from echallan.parivahan.gov.in.',
            'Verify vehicle chassis number, color, and model against camera frame.',
            'Submit grievance on the Parivahan portal if vehicle make does not match.',
          ],
        },
        {
          phase: 'Phase 2: Virtual Court or Lok Adalat Listing (Days 6 to 30)',
          timeline: 'Within 30 Days',
          actions: [
            'Access vcourts.gov.in using challan or vehicle registration number.',
            'Plead guilty and pay nominal compounded fee, or plead not guilty to transfer to regular Traffic Court.',
            'Register token on state legal services authority portal for upcoming National Lok Adalat.',
          ],
        },
      ],
      hearingPreparationTips: [
        'Carry two colored printouts of your vehicle and the disputed camera frame side-by-side.',
        'Keep original RC, Driving License, and Fastag statement handy.',
        'Maintain formal and polite tone before the Virtual Court Magistrate.',
      ],
      estimatedCostAndFeeQuestions: [
        'Ask lawyer: Is formal advocate representation required, or can citizen appear in person?',
        'Ask lawyer: What are the compounding fees in Lok Adalat vs regular Traffic Court?',
      ],
      dosAndDonts: {
        dos: [
          'Verify your challan status only on official .gov.in domains (echallan.parivahan.gov.in).',
          'Download and save the digital payment receipt immediately upon compounding.',
        ],
        donts: [
          'Never pay fines through suspicious SMS links or third-party phishing apps.',
          'Never drive with pending unaddressed Virtual Court summons to avoid vehicle impoundment.',
        ],
      },
    };
  }

  // 2. Consumer Dispute Prep Kit
  if (isConsumer) {
    return {
      caseTitle: 'Consumer Forum Dispute Preparation Kit (ग्राहक मंच तैयारी)',
      caseType: 'consumer',
      summaryInPlainWords:
        'Consumer complaint for defective goods, deficiency in service, or refund refusal before District Consumer Commission (DCDRC).',
      keyQuestionsToAskLawyer: [
        {
          question: 'Are we within the mandatory 2-year limitation period under Section 69 of CPA 2019?',
          questionHindiOrMarathi: 'क्या हमारी शिकायत कारण उत्पन्न होने की तारीख से 2 साल की समयसीमा के अंदर है?',
          whyThisMatters: 'Consumer courts reject claims filed after 2 years unless delay is formally condoned.',
        },
        {
          question: 'Can we file electronically through the e-Daakhil portal without physical registry visits?',
          questionHindiOrMarathi: 'क्या हम ई-दाखिल पोर्टल (e-Daakhil) के माध्यम से ऑनलाइन केस दर्ज कर सकते हैं?',
          whyThisMatters: 'E-Daakhil allows end-to-end digital filing, fee payment, and virtual hearings.',
        },
      ],
      documentsToCarry: [
        { name: 'Original Purchase Invoice / Tax Bill with GST Number', mandatory: true, whyNeeded: 'Proof of consumer transaction' },
        { name: 'Warranty Card & Service Job Sheets', mandatory: true, whyNeeded: 'Proving defect during warranty' },
        { name: 'Copy of Legal Demand Notice sent along with India Post delivery tracking', mandatory: true, whyNeeded: 'Pre-litigation compliance' },
        { name: 'Email / WhatsApp correspondence with Customer Support', mandatory: false, whyNeeded: 'Proving deficiency in service' },
      ],
      stepByStepActionPlan: [
        {
          phase: 'Phase 1: Pre-Filing (Days 1 to 15)',
          timeline: 'Week 1-2',
          actions: [
            'Issue 15-day statutory legal notice demanding replacement or refund.',
            'Collate service engineer inspection reports and email complaints.',
          ],
        },
        {
          phase: 'Phase 2: E-Daakhil Filing (Days 16 to 30)',
          timeline: 'Month 1',
          actions: [
            'Upload consumer complaint with supporting affidavits on edaakhil.nic.in.',
            'Pay nominal consumer commission fees online.',
            'Commission issues notice to opposite party returnable in 30 days.',
          ],
        },
      ],
      hearingPreparationTips: [
        'Tabulate your financial claims clearly: Purchase price + interest + compensation.',
        'Keep original defective product or laboratory test report safe.',
      ],
      estimatedCostAndFeeQuestions: [
        'Ask lawyer: What is the court fee based on claim value under CPA 2019 rules?',
        'Ask lawyer: Can litigation costs be recovered from the manufacturer?',
      ],
      dosAndDonts: {
        dos: [
          'Preserve the original product packaging, serial numbers, and tax invoice.',
          'Record video proof demonstrating product malfunction.',
        ],
        donts: [
          'Do not get the product repaired by unauthorized third-party technicians during warranty.',
          'Do not sign delivery acknowledgments stating "satisfied" unless fully tested.',
        ],
      },
    };
  }

  // 3. Section 138 Cheque Bounce Prep Kit
  if (isCheque) {
    return {
      caseTitle: 'Section 138 NI Act Cheque Dishonour Case Preparation',
      caseType: 'cheque_bounce',
      summaryInPlainWords: 'Cheque bounce case involving statutory notice, bank memos, and 15-day limitation compliance.',
      keyQuestionsToAskLawyer: [
        {
          question: 'Is our complaint strictly within the 30-day limitation period from the expiry of the 15-day notice?',
          questionHindiOrMarathi: 'क्या हमारा केस 15 दिन का नोटिस खत्म होने के बाद 30 दिन की समयसीमा (Limitation) के अंदर है?',
          whyThisMatters: 'If filed even 1 day late without a formal condonation of delay application, the court cannot take cognizance.',
        },
        {
          question: 'Can we apply for 20% Interim Compensation under Section 143A of the NI Act?',
          questionHindiOrMarathi: 'क्या हम धारा 143A के तहत 20% अंतरिम मुआवज़े (Interim Compensation) की अर्ज़ी लगा सकते हैं?',
          whyThisMatters: 'Court can direct the accused to deposit 20% of the cheque amount during trial.',
        },
        {
          question: 'What are the estimated court fees and stamp duty for filing in this court?',
          questionHindiOrMarathi: 'इस केस को दर्ज करने के लिए कोर्ट फीस और स्टांप ड्यूटी कितनी लगेगी?',
          whyThisMatters: 'Court fees vary by state and cheque amount.',
        },
      ],
      documentsToCarry: [
        { name: 'Original Cheque Leaf (Front & Back photocopy + Original)', mandatory: true, whyNeeded: 'Primary instrument' },
        { name: 'Bank Return Memo (with official CTS stamp)', mandatory: true, whyNeeded: 'Section 146 statutory presumption' },
        { name: 'Office copy of Legal Notice sent', mandatory: true, whyNeeded: 'Proof of demand' },
        { name: 'India Post Speed Post Receipt & Online Delivery Tracking', mandatory: true, whyNeeded: 'Proof of date of delivery' },
        { name: 'Invoices / Ledger / Agreement proving the debt', mandatory: true, whyNeeded: 'Rebutting loan or gift defenses' },
      ],
      stepByStepActionPlan: [
        {
          phase: 'Phase 1: Pre-Filing (Days 1 to 5)',
          timeline: 'Immediate',
          actions: [
            'Download India Post tracking report before online portal cache expires.',
            'Collect bank return memo signed and stamped by branch manager.',
            'Draft Complaint under Section 138 NI Act with verification affidavit.',
          ],
        },
        {
          phase: 'Phase 2: Filing & Cognizance (Days 6 to 20)',
          timeline: 'Within 30 Days',
          actions: [
            'File before the Chief Metropolitan Magistrate / Judicial Magistrate.',
            'Lead Complainant Pre-Summoning Evidence on affidavit under Section 145 NI Act.',
            'Magistrate issues summons to accused.',
          ],
        },
      ],
      hearingPreparationTips: [
        'Dress formally in court (avoid bright or casual clothes).',
        'Carry two self-attested photocopies of your Aadhaar card and PAN card.',
        'Never speak directly to the Magistrate unless your Advocate asks you to or Magistrate addresses you.',
      ],
      estimatedCostAndFeeQuestions: [
        'Ask lawyer: What is your fee structure (lump-sum vs per-hearing)?',
        'Ask lawyer: Are process fees (summon notices) included?',
      ],
      dosAndDonts: {
        dos: [
          'Keep the original cheque in a plastic sleeve to protect paper integrity.',
          'Bring 3 photocopies of every document to the chamber meeting.',
        ],
        donts: [
          'Never give your only original document to anyone without a written acknowledgment receipt.',
          'Never sign blank affidavits.',
        ],
      },
    };
  }

  // 4. Criminal / Police / Bail Prep Kit
  if (isCriminal) {
    return {
      caseTitle: 'Police Investigation & Bail Preparation Kit (पुलिस जांच व ज़मानत तैयारी)',
      caseType: 'criminal',
      summaryInPlainWords:
        'Handling police summons under Section 41A CrPC / 35(3) BNSS or preparing for anticipatory/regular bail.',
      keyQuestionsToAskLawyer: [
        {
          question: 'Are the offenses alleged in the FIR bailable or non-bailable?',
          questionHindiOrMarathi: 'क्या एफआईआर में दर्ज धाराएं ज़मानती हैं या गैर-ज़मानती?',
          whyThisMatters: 'In bailable offenses, bail is a matter of statutory right at the police station itself.',
        },
        {
          question: 'Should we file an Anticipatory Bail application under Section 482 BNSS (438 CrPC)?',
          questionHindiOrMarathi: 'क्या हमें गिरफ्तारी से बचने के लिए अग्रिम ज़मानत (Anticipatory Bail) लगानी चाहिए?',
          whyThisMatters: 'Prevents custodial arrest by police during investigation.',
        },
      ],
      documentsToCarry: [
        { name: 'Copy of FIR or Section 41A Police Summons Notice', mandatory: true, whyNeeded: 'Exact charges' },
        { name: 'Aadhaar Card, PAN Card, and permanent residence proof', mandatory: true, whyNeeded: 'Proving no flight risk' },
        { name: 'Bank statements or alibi proof for the relevant date', mandatory: false, whyNeeded: 'Disproving presence or intent' },
      ],
      stepByStepActionPlan: [
        {
          phase: 'Phase 1: Summons Compliance & Written Statement (Day 1 - 3)',
          timeline: 'Immediate',
          actions: [
            'Draft formal response answering specific questions in 41A notice.',
            'Appear with counsel before the Investigating Officer.',
            'Obtain stamped receiving on copy of reply.',
          ],
        },
      ],
      hearingPreparationTips: [
        'Remain calm and truthful; answer only what is asked.',
        'Never sign blank papers or confessional memos inside police station.',
      ],
      estimatedCostAndFeeQuestions: [
        'Ask lawyer: What is the fee for anticipatory bail before Sessions Court vs High Court?',
      ],
      dosAndDonts: {
        dos: [
          'Always attend police summons with legal advice; do not abscond.',
          'Carry copies of identity and address proof.',
        ],
        donts: [
          'Never surrender without consulting a defense advocate.',
          'Do not intimidate or contact the complainant.',
        ],
      },
    };
  }

  // 5. Commercial & Dues Recovery Prep Kit
  if (isCommercial) {
    return {
      caseTitle: 'Commercial Debt & Dues Recovery Preparation Kit (पैसों की वसूली)',
      caseType: 'commercial',
      summaryInPlainWords: 'Recovery of outstanding commercial dues, unpaid invoices, or contract arrears.',
      keyQuestionsToAskLawyer: [
        {
          question: 'Can we approach MSME Samadhaan for mandatory conciliation and 3x bank interest?',
          questionHindiOrMarathi: 'क्या हम एमएसएमई समाधान पोर्टल पर 3 गुना ब्याज के साथ वसूली केस कर सकते हैं?',
          whyThisMatters: 'MSME registered suppliers receive statutory compound interest at 3x RBI rate.',
        },
        {
          question: 'Can we file a Summary Suit under Order 37 CPC for swift decree?',
          questionHindiOrMarathi: 'क्या हम आर्डर 37 सीपीसी के तहत समरी सूट लगा सकते हैं?',
          whyThisMatters: 'Defendant cannot defend without establishing substantial defense, preventing delay.',
        },
      ],
      documentsToCarry: [
        { name: 'Invoices, Delivery Challans, and E-Way Bills', mandatory: true, whyNeeded: 'Proof of delivery' },
        { name: 'Ledger Statement with Balance Confirmation / Stamped Ledger', mandatory: true, whyNeeded: 'Proving admitted debt' },
        { name: 'Statutory Demand Notice with proof of service', mandatory: true, whyNeeded: 'Formal default' },
      ],
      stepByStepActionPlan: [
        {
          phase: 'Phase 1: Demand & Pre-Institution Mediation (Days 1 to 30)',
          timeline: 'Month 1',
          actions: [
            'Dispatch statutory 15-day recovery legal notice.',
            'Initiate mandatory Pre-Institution Mediation under Commercial Courts Act.',
          ],
        },
      ],
      hearingPreparationTips: [
        'Keep invoice chronological summary and GST portal payment confirmations ready.',
      ],
      estimatedCostAndFeeQuestions: [
        'Ask lawyer: What is the ad-valorem court fee on the recovery amount?',
      ],
      dosAndDonts: {
        dos: [
          'Match GST returns (GSTR-1 and GSTR-3B) with claimed invoices.',
        ],
        donts: [
          'Do not wait past 3 years; limitation for debt recovery is strictly 3 years from invoice due date.',
        ],
      },
    };
  }

  // 6. Property / Civil / Land Default
  return {
    caseTitle: 'Property & Injunction Case Preparation Kit (जमीन व मालमत्ता वाद)',
    caseType: 'property_dispute',
    summaryInPlainWords: 'Civil suit for declaration, permanent injunction and protection of lawful possession.',
    keyQuestionsToAskLawyer: [
      {
        question: 'Can we obtain an ex-parte ad-interim temporary injunction under Order 39 Rules 1 & 2 CPC on Day 1?',
        questionHindiOrMarathi: 'काय कोर्ट पहिल्याच दिवशी तात्पुरता मनाई हुकूम (Temporary Injunction) देऊ शकते का?',
        whyThisMatters: 'Prevents the opposite party from demolishing structures, selling, or creating third-party rights.',
      },
      {
        question: 'Will we need a Court Commissioner spot inspection (Panchnama)?',
        questionHindiOrMarathi: 'जागेची पाहणी करण्यासाठी कोर्ट कमिशनर (Court Commissioner) नेमण्याची गरज आहे का?',
        whyThisMatters: 'Provides an independent court report verifying boundary damage and current possession.',
      },
    ],
    documentsToCarry: [
      { name: 'Certified 7/12 (Satbara) Extract / Property Card (recent)', mandatory: true, whyNeeded: 'Proof of title & possession' },
      { name: 'Ferfar Patra (Mutation Entries Index)', mandatory: true, whyNeeded: 'Chain of devolution' },
      { name: 'Official Mojani Map (TILR Demarcation Map)', mandatory: true, whyNeeded: 'Exact disputed boundaries' },
      { name: 'Photographs and CCTV/video of recent trespass or damage', mandatory: true, whyNeeded: 'Demonstrating urgency and irreparable harm' },
    ],
    stepByStepActionPlan: [
      {
        phase: 'Phase 1: Urgent Injunction (Days 1 to 7)',
        timeline: 'Week 1',
        actions: [
          'Draft Special Civil Suit with Injunction Application under Order 39 CPC.',
          'Pay requisite court fees calculated on property valuation.',
          'Move urgent mention before Civil Judge for ad-interim relief.',
        ],
      },
    ],
    hearingPreparationTips: [
      'Be present in court at 11:00 AM sharp on the date of hearing.',
      'Carry the latest 7/12 extract downloaded with digital signature.',
      'Keep mobile on silent inside the courtroom.',
    ],
    estimatedCostAndFeeQuestions: [
      'What is the court fee based on property valuation (State Court Fees Act)?',
      'What are the expenses for Court Commissioner inspection?',
    ],
    dosAndDonts: {
      dos: [
        'Take date-stamped photographs of the current site boundary immediately.',
        'Preserve all tax receipts and electricity bills under your name.',
      ],
      donts: [
        'Do not take law into your own hands or indulge in physical altercations.',
        'Do not sign any unregistered settlement agreement without legal counsel.',
      ],
    },
  };
}
