// Gnani AI - Supported Indian Regional Languages Layer
import { LanguageCode } from '@/types';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  label: string; // e.g. "मराठी (Marathi)"
  shortLabel: string;
  region: string;
  sampleQuestion: string;
  sampleTranslation: string;
  category: 'most_used' | 'regional';
  badgeClass: string;
}

export const GNANI_SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'indic-auto',
    name: 'Indic Auto-Detect',
    nativeName: 'ऑटो डिटेक्ट',
    label: 'Indic Auto (Auto-Detect Speech)',
    shortLabel: 'Auto',
    region: 'Pan-India',
    sampleQuestion: 'मेरा चेक बाउंस हो गया है और 15 दिन की लीगल नोटिस मिली है, मुझे क्या करना चाहिए?',
    sampleTranslation: 'My cheque bounced and I received a 15-day statutory legal notice.',
    category: 'most_used',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    label: 'हिन्दी (Hindi)',
    shortLabel: 'हिन्दी',
    region: 'North & Central India',
    sampleQuestion: 'मेरा ₹3.5 लाख का चेक बाउंस हो गया है और सामने वाले ने 15 दिन का लीगल नोटिस भेजा है। मुझे क्या करना चाहिए?',
    sampleTranslation: 'My ₹3.5 Lakh cheque bounced and the payee sent a 15-day Section 138 statutory notice. What should I do?',
    category: 'most_used',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  {
    code: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    label: 'मराठी (Marathi)',
    shortLabel: 'मराठी',
    region: 'Maharashtra & Goa',
    sampleQuestion: 'घरमालकाने मला 15 दिवसांत घर रिकामे करण्याची नोटीस पाठवली आहे, पण मी नियमितपणे भाडे देत आहे. माझे काय अधिकार आहेत?',
    sampleTranslation: 'Landlord served an arbitrary 15-day eviction notice despite regular rent payment. What are my rights?',
    category: 'most_used',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  {
    code: 'en-IN',
    name: 'Indian English / Hinglish',
    nativeName: 'English (India)',
    label: 'Hinglish / Indian English',
    shortLabel: 'English',
    region: 'Pan-India Urban & Professional',
    sampleQuestion: 'Company is forcing a 3-month notice period buyout and withholding my relieving letter and full & final settlement.',
    sampleTranslation: 'Employer withholding experience certificate and final settlement dues over notice period buyout.',
    category: 'most_used',
    badgeClass: 'bg-stone-100 text-stone-900 border-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700',
  },
  {
    code: 'gu-IN',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    label: 'ગુજરાતી (Gujarati)',
    shortLabel: 'ગુજરાતી',
    region: 'Gujarat & Western India',
    sampleQuestion: 'મારી જમીનના 7/12 ઉતારામાં ખોટા નામ દાખલ કરવામાં આવ્યા છે. મામલતદાર કચેરીમાં તકરારી કેસ કેવી રીતે દાખલ કરવો?',
    sampleTranslation: 'Incorrect names entered in my land 7/12 revenue record. How do I file a dispute in Mamlatdar court?',
    category: 'regional',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  {
    code: 'bn-IN',
    name: 'Bengali',
    nativeName: 'বাংলা',
    label: 'বাংলা (Bengali)',
    shortLabel: 'বাংলা',
    region: 'West Bengal & Eastern India',
    sampleQuestion: 'বিল্ডার ফ্ল্যাট হস্তান্তর করতে ২ বছর দেরি করেছে এবং ক্ষতিপূরণ দিতে অস্বীকার করছে। ক্রেতা সুরক্ষা আদালতে কীভাবে অভিযোগ করব?',
    sampleTranslation: 'Builder delayed flat possession by 2 years and refuses compensation. How do I file in Consumer Court (RERA)?',
    category: 'regional',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800/60',
  },
  {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    label: 'தமிழ் (Tamil)',
    shortLabel: 'தமிழ்',
    region: 'Tamil Nadu & Puducherry',
    sampleQuestion: 'என் வேலை ஒப்பந்தத்தில் 2 வருட சர்வீஸ் பாண்ட் மற்றும் இழப்பீட்டுத் தொகை கோருகிறார்கள். இதை நான் சட்டப்படி எதிர்கொள்ள முடியுமா?',
    sampleTranslation: 'My employment contract imposes a 2-year service bond and financial penalty. Can I challenge this under Section 27?',
    category: 'regional',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
  },
  {
    code: 'te-IN',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    label: 'తెలుగు (Telugu)',
    shortLabel: 'తెలుగు',
    region: 'Andhra Pradesh & Telangana',
    sampleQuestion: 'రుణ సంస్థ నా అనుమతి లేకుండా అధిక చక్రవడ్డీ వసూలు చేస్తోంది மற்றும் రికవరీ ఏజెంట్లతో వేధిస్తోంది. పోలీసుల వద్ద రక్షణ పొందవచ్చా?',
    sampleTranslation: 'Lender charging compound interest and sending recovery agents without due process. How to seek legal protection?',
    category: 'regional',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
  },
  {
    code: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    label: 'ಕನ್ನಡ (Kannada)',
    shortLabel: 'ಕನ್ನಡ',
    region: 'Karnataka',
    sampleQuestion: 'ನನ್ನ ಪೂರ್ವಜರ ಆಸ್ತಿಯ ಖಾತಾ ಬದಲಾವಣೆಗೆ ಕಂದಾಯ ಅಧಿಕಾರಿಗಳು ಅನಗತ್ಯ ತೊಂದರೆ ನೀಡುತ್ತಿದ್ದಾರೆ. ಹೈಕೋರ್ಟ್‌ನಲ್ಲಿ ರಿಟ್ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದೇ?',
    sampleTranslation: 'Revenue authorities delaying ancestral property khata transfer arbitrarily. Can I file a writ in High Court?',
    category: 'regional',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  {
    code: 'ml-IN',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    label: 'മലയാളം (Malayalam)',
    shortLabel: 'മലയാളം',
    region: 'Kerala & Lakshadweep',
    sampleQuestion: 'വാടക കരാർ പ്രകാരമുള്ള സെക്യൂരിറ്റി ഡെപ്പോസിറ്റ് തിരികെ തരാൻ വീട്ടുടമസ്ഥൻ വിസമ്മതിക്കുന്നു. എന്ത് നിയമനടപടി സ്വീകരിക്കണം?',
    sampleTranslation: 'Landlord refuses to refund rental security deposit upon vacating premise. What legal action can be taken?',
    category: 'regional',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
  },
  {
    code: 'pa-IN',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    label: 'ਪੰਜਾਬੀ (Punjabi)',
    shortLabel: 'ਪੰਜਾਬੀ',
    region: 'Punjab & Chandigarh',
    sampleQuestion: 'ਸਾਡੀ ਪਿੰਡ ਵਾਲੀ ਜ਼ਮੀਨ ਦੀ ਗਿਰਦਾਵਰੀ ਵਿੱਚ ਗਲਤ ਇੰਦਰਾਜ ਹੋ ਗਿਆ ਹੈ। ਮਾਲ ਅਫ਼ਸਰ ਕੋਲ ਦਰੁਸਤੀ ਲਈ ਕੀ ਕਾਰਵਾਈ ਹੋਵੇਗੀ?',
    sampleTranslation: 'Incorrect entry made in village agricultural land revenue girdawari. What is the process for revenue correction?',
    category: 'regional',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60',
  },
  {
    code: 'or-IN',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    label: 'ଓଡ଼ିଆ (Odia)',
    shortLabel: 'ଓଡ଼ିଆ',
    region: 'Odisha',
    sampleQuestion: 'ଜମି ପଟ୍ଟା ସଂଶୋଧନ ପାଇଁ ତହସିଲଦାର କାର୍ଯ୍ୟାଳୟରେ ଦାଖଲ ହୋଇଥିବା କେସ୍ରେ କୌଣସି ପଦକ୍ଷେପ ନିଆଯାଉ ନାହିଁ।',
    sampleTranslation: 'No hearing or action being taken by Tehsildar office on land title patta correction application.',
    category: 'regional',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  },
  {
    code: 'as-IN',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    label: 'অসমীয়া (Assamese)',
    shortLabel: 'অসমীয়া',
    region: 'Assam & North East',
    sampleQuestion: 'মোৰ নামত থকা পৈতৃক মাটিৰ ম্যাদী পট্টা আন এজন ব্যক্তিৰ নামত ভুৱা নথিপত্ৰৰে হস্তান্তৰ কৰা হৈছে।',
    sampleTranslation: 'My ancestral land periodic patta was fraudulently mutated using forged documents. How do I challenge it?',
    category: 'regional',
    badgeClass: 'bg-lime-100 text-lime-900 border-lime-300 dark:bg-lime-950/50 dark:text-lime-300 dark:border-lime-800/60',
  },
  {
    code: 'ur-IN',
    name: 'Urdu',
    nativeName: 'اُردُو',
    label: 'اُردُو (Urdu)',
    shortLabel: 'اُردُو',
    region: 'North & Deccan India',
    sampleQuestion: 'میرے کرایہ داری معاہدے کے اختتام پر مالک مکان سیکیورٹی ڈپازٹ واپس کرنے سے انکار کر رہا ہے۔ قانونی چارہ جوئی کیسے کی جائے؟',
    sampleTranslation: 'Landlord refusing to refund tenant security deposit upon agreement expiry. What legal remedy is available?',
    category: 'regional',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60',
  },
];

export function getLanguageMeta(code?: string): LanguageMeta {
  const match = GNANI_SUPPORTED_LANGUAGES.find(l => l.code === code);
  if (match) return match;
  return GNANI_SUPPORTED_LANGUAGES[0]; // Indic Auto fallback
}

export function getAllMultiLangCodes(): string {
  return GNANI_SUPPORTED_LANGUAGES
    .filter(l => l.code !== 'indic-auto')
    .map(l => l.code)
    .join(',');
}

// ========================================================
// Multilingual Preset Scenarios (Preserves Selected Language)
// ========================================================
export interface PresetScenario {
  id: string;
  label: string;
  questions: Partial<Record<LanguageCode, string>>;
  english: string;
}

export const PRESET_SCENARIOS: Record<string, PresetScenario> = {
  cheque: {
    id: 'cheque',
    label: '₹3.5L Cheque Bounce Notice',
    english: 'My ₹3.5 Lakh cheque bounced at the bank and the other party sent a 15-day Section 138 statutory notice. What should I do?',
    questions: {
      'hi-IN': 'मेरा ₹3.5 लाख का चेक बैंक में बाउंस हो गया है और सामने वाले ने 15 दिन का कानूनी नोटिस भेजा है। मुझे क्या करना चाहिए?',
      'mr-IN': 'माझा ₹३.५ लाखांचा चेक बँकेत बाऊन्स झाला असून समोरच्या व्यक्तीने १५ दिवसांची कायदेशीर नोटीस पाठवली आहे. मी काय करावे?',
      'gu-IN': 'મારો ₹3.5 લાખનો ચેક બેંકમાં બાઉન્સ થયો છે અને સામેવાળાએ 15 દિવસની કાનૂની નોટિસ મોકલી છે. મારે શું કરવું જોઈએ?',
      'bn-IN': 'আমার ₹৩.৫ লাখ টাকার চেক ব্যাংকে বাউন্স হয়েছে এবং অপর পক্ষ ১৫ দিনের আইনি নোটিশ পাঠিয়েছে। আমার কী করা উচিত?',
      'ta-IN': 'எனது ₹3.5 லட்சம் காசோலை வங்கியில் பவுன்ஸ் ஆகிவிட்டது, எதிர் தரப்பினர் 15 நாள் சட்ட அறிவிப்பு அனுப்பியுள்ளனர். நான் என்ன செய்ய வேண்டும்?',
      'te-IN': 'నా ₹3.5 లక్షల చెక్ బ్యాంకులో బౌన్స్ అయింది మరియు ఎదుటి వ్యక్తి 15 రోజుల లీగల్ నోటీసు పంపారు. నేను ఏమి చేయాలి?',
      'kn-IN': 'ನನ್ನ ₹3.5 ಲಕ್ಷದ ಚೆಕ್ ಬ್ಯಾಂಕಿನಲ್ಲಿ ಬೌನ್ಸ್ ಆಗಿದ್ದು, ಎದುರು ಪಕ್ಷದವರು 15 ದಿನಗಳ ಕಾನೂನು ನೋಟಿಸ್ ಕಳುಹಿಸಿದ್ದಾರೆ. ನಾನು ಏನು ಮಾಡಬೇಕು?',
      'ml-IN': 'എൻ്റെ ₹3.5 ലക്ഷത്തിൻ്റെ ചെക്ക് ബാങ്കിൽ മടങ്ങിപ്പോയി, എതിർകക്ഷി 15 ദിവസത്തെ ലീഗൽ നോട്ടീസ് അയച്ചിട്ടുണ്ട്. ഞാൻ എന്തുചെയ്യണം?',
      'pa-IN': 'ਮੇਰਾ ₹3.5 ਲੱਖ ਦਾ ਚੈੱਕ ਬੈਂਕ ਵਿੱਚ ਬਾਊਂਸ ਹੋ ਗਿਆ ਹੈ ਅਤੇ ਦੂਜੀ ਧਿਰ ਨੇ 15 ਦਿਨਾਂ ਦਾ ਕਾਨੂੰਨੀ ਨੋਟਿਸ ਭੇਜਿਆ ਹੈ। ਮੈਨੂੰ ਕੀ ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ?',
      'or-IN': 'ମୋର ₹୩.୫ ଲକ୍ଷର ଚେକ୍ ବ୍ୟାଙ୍କରେ ବାଉନ୍ସ ହୋଇଛି ଏବଂ ଅପରପକ୍ଷ ୧୫ ଦିନର ଆଇନଗତ ନୋଟିସ୍ ପଠାଇଛି। ମୁଁ କ’ଣ କରିବା ଉଚିତ୍?',
      'as-IN': 'মোৰ ৩.৫ লাখ টকাৰ চেকখন বেংকত বাউন্স হৈছে আৰু বিপৰীত পক্ষই ১৫ দিনৰ আইনী জাননী প্ৰেৰণ কৰিছে। মই কি কৰা উচিত?',
      'ur-IN': 'میرا 3.5 لاکھ روپے کا چیک بینک میں باؤنس ہو گیا ہے اور دوسری پارٹی نے 15 دن کا قانونی نوٹس بھیجا ہے۔ مجھے کیا کرنا چاہیے؟',
      'en-IN': 'My ₹3.5 Lakh cheque bounced at the bank and the payee sent a 15-day Section 138 statutory notice. What should I do?',
    },
  },
  landlord: {
    id: 'landlord',
    label: 'Tenant Eviction Threat',
    english: 'Landlord sent me notice to vacate house in 15 days despite regular rent payment. What are my rights?',
    questions: {
      'hi-IN': 'मकान मालिक ने मुझे 15 दिन में घर खाली करने का नोटिस दिया है, जबकि मैं समय पर किराया दे रहा हूँ। मेरे क्या अधिकार हैं?',
      'mr-IN': 'घरमालकाने मला १५ दिवसांत घर रिकामे करण्याची नोटीस पाठवली आहे, पण मी नियमितपणे भाडे देत आहे. माझे काय अधिकार आहेत?',
      'gu-IN': 'મકાન માલિકે મને 15 દિવસમાં ઘર ખાલી કરવાની નોટિસ આપી છે, પરંતુ હું નિયમિત ભાડું ચૂકવું છું. મારા શું અધિકારો છે?',
      'bn-IN': 'বাড়িওয়ালা আমাকে ১৫ দিনের মধ্যে বাড়ি খালি করার নোটিশ দিয়েছে, অথচ আমি নিয়মিত ভাড়া দিচ্ছি। আমার কী অধিকার আছে?',
      'ta-IN': 'வீட்டு உரிமையாளர் என்னை 15 நாட்களில் வீட்டை காலி செய்ய நோட்டீஸ் அனுப்பியுள்ளார், ஆனால் நான் முறையாக வாடகை செலுத்துகிறேன். எனது உரிமைகள் என்ன?',
      'te-IN': 'ఇంటి యజమాని 15 రోజుల్లో ఇల్లు ఖాళీ చేయాలని నోటీసు ఇచ్చారు, కానీ నేను క్రమం తప్పకుండా అద్దె చెల్లిస్తున్నాను. నా హక్కులు ఏమిటి?',
      'kn-IN': 'ಮನೆಮಾಲೀಕರು 15 ದಿನಗಳಲ್ಲಿ ಮನೆ ಖಾಲಿ ಮಾಡಲು ನೋಟಿಸ್ ನೀಡಿದ್ದಾರೆ, ಆದರೆ ನಾನು ಸರಿಯಾಗಿ ಬಾಡಿಗೆ ಪಾವತಿಸುತ್ತಿದ್ದೇನೆ. ನನ್ನ ಹಕ್ಕುಗಳೇನು?',
      'ml-IN': 'വാടക കൃത്യമായി നൽകിയിട്ടും 15 ദിവസത്തിനകം വീടൊഴിയാൻ ഉടമസ്ഥൻ നോട്ടീസ് നൽകി. എൻ്റെ അവകാശങ്ങൾ എന്തൊക്കെയാണ്?',
      'pa-IN': 'ਮਕਾਨ ਮਾਲਕ ਨੇ ਮੈਨੂੰ 15 ਦਿਨਾਂ ਵਿੱਚ ਘਰ ਖਾਲੀ ਕਰਨ ਦਾ ਨੋਟਿਸ ਭੇਜਿਆ ਹੈ, ਪਰ ਮੈਂ ਬਾਕਾਇਦਾ ਕਿਰਾਇਆ ਦੇ ਰਿਹਾ ਹਾਂ। ਮੇਰੇ ਕੀ ਹੱਕ ਹਨ?',
      'or-IN': 'ଘରମାଲିକ ମୋତେ ୧୫ ଦିନ ମଧ୍ୟରେ ଘର ଖାଲି କରିବାକୁ ନୋଟିସ୍ ଦେଇଛନ୍ତି, କିନ୍ତୁ ମୁଁ ନିୟମିତ ଭଡ଼ା ଦେଉଛି। ମୋର କ’ଣ ଅଧିକାର ଅଛି?',
      'as-IN': 'ঘৰৰ মালিকে মোক ১৫ দিনৰ ভিতৰত ঘৰ খালী কৰাৰ জাননী দিছে, কিন্তু মই নিয়মিতভাৱে ভাড়া দি আছোঁ। মোৰ কি অধিকাৰ আছে?',
      'ur-IN': 'مکان مالک نے مجھے 15 دن میں گھر خالی کرنے کا نوٹس دیا ہے، حالانکہ میں باقاعدگی سے کرایہ ادا کر رہا ہوں۔ میرے کیا حقوق ہیں؟',
      'en-IN': 'Landlord served an arbitrary 15-day eviction notice despite regular rent payment. What are my legal rights?',
    },
  },
  land: {
    id: 'land',
    label: 'Farm Boundary & Land Encroachment',
    english: 'Builder brought JCB to our farm, demolished fencing claiming a forged receipt. We have not signed any sale deed.',
    questions: {
      'hi-IN': 'बिल्डर ने हमारे खेत पर जेसीबी लाकर बाड़ तोड़ दी और झूठी रसीद दिखाकर जमीन पर दावा कर रहा है। हमें क्या करना चाहिए?',
      'mr-IN': 'बिल्डरने आमच्या शेतात जेसीबी आणून कुंपण तोडले आणि खोटी इसार पावती असल्याचा दावा केला. आम्ही काय करावे?',
      'gu-IN': 'બિલ્ડરે અમારા ખેતરમાં જેસીબી લાવીને ફેન્સિંગ તોડી નાખી અને નકલી પાવતી બતાવી જમીન પર દાવો કરી રહ્યો છે. અમારે શું કરવું?',
      'bn-IN': 'বিল্ডার আমাদের জমিতে জেসিবি এনে সীমানা ভেঙে দিয়েছে এবং জাল রসিদ দেখিয়ে দাবি করছে। আমাদের কী করা উচিত?',
      'ta-IN': 'பில்டர் எங்கள் விவசாய நிலத்தில் ஜேசிபி கொண்டு வந்து வேலியை இடித்து பொய் ரசீது காட்டி உரிமை கொண்டாடுகிறார். நாங்கள் என்ன செய்ய வேண்டும்?',
      'te-IN': 'బిల్డర్ మా వ్యవసాయ భూమిలో జేసీబీ తెచ్చి కంచెను కూల్చివేసి తప్పుడు రసీదుతో ఆక్రమించేందుకు ప్రయత్నిస్తున్నాడు. మేము ఏమి చేయాలి?',
      'kn-IN': 'ಬಿಲ್ಡರ್ ನಮ್ಮ ಹೊಲಕ್ಕೆ ಜೆಸಿಬಿ ತಂದು ಬೇಲಿ ಮುರಿದು ನಕಲಿ ರಶೀದಿ ತೋರಿಸಿ ಜಮೀನಿಗೆ ಹಕ್ಕು ಸಾಧಿಸುತ್ತಿದ್ದಾನೆ. ನಾವು ಏನು ಮಾಡಬೇಕು?',
      'ml-IN': 'ബിൽഡർ ഞങ്ങളുടെ കൃഷിഭൂമിയിൽ ജെസിബി കൊണ്ടുവന്ന് വേലി തകർക്കുകയും വ്യാജ രസീത് കാണിച്ച് അവകാശവാദം ഉന്നയിക്കുകയും ചെയ്യുന്നു. ഞങ്ങൾ എന്തുചെയ്യണം?',
      'pa-IN': 'ਬਿਲਡਰ ਨੇ ਸਾਡੇ ਖੇਤ ਵਿੱਚ ਜੇਸੀਬੀ ਲਿਆ ਕੇ ਵਾੜ ਤੋੜ ਦਿੱਤੀ ਅਤੇ ਜਾਅਲੀ ਰਸੀਦ ਦਿਖਾ ਕੇ ਜ਼ਮੀਨ ਤੇ ਦਾਅਵਾ ਕਰ ਰਿਹਾ ਹੈ। ਅਸੀਂ ਕੀ ਕਰੀਏ?',
      'or-IN': 'ବିଲ୍ଡର୍ ଆମ ଜମିରେ ଜେସିବି ଆଣି ବାଡ଼ ଭାଙ୍ଗିଦେଇଛି ଏବଂ ନକଲି ରସିଦ ଦେଖାଇ ଦାବି କରୁଛି। ଆମେ କ’ଣ କରିବା ଉଚିତ୍?',
      'as-IN': 'বিল্ডাৰে আমাৰ মাটিত জেচিবি আনি সীমাৰ জেওৰা ভাঙি ভুৱা ৰচিদ দেখুৱাই দাবী কৰিছে। আমি কি কৰা উচিত?',
      'ur-IN': 'بلڈر نے ہمارے کھیت پر جے سی بی لا کر باڑ توڑ دی اور جعلی رسید دکھا کر زمین پر دعویٰ کر رہا ہے۔ ہمیں کیا کرنا چاہیے؟',
      'en-IN': 'Builder brought JCB to our farm, demolished fencing claiming a false receipt. We have not signed any sale deed.',
    },
  },
  police: {
    id: 'police',
    label: 'Police 41A Summons',
    english: 'I received a Section 41A notice from Cyber Crime police to appear in 3 days. Will I be arrested?',
    questions: {
      'hi-IN': 'मुझे पुलिस स्टेशन से धारा 41A का नोटिस आया है जिसमें 3 दिन में हाजिर होने को कहा गया है। क्या मुझे गिरफ्तार किया जाएगा?',
      'mr-IN': 'मला पोलीस ठाण्यातून कलम ४१A ची नोटीस आली असून ३ दिवसांत हजर राहण्यास सांगितले आहे. मला अटक होऊ शकते का?',
      'gu-IN': 'મને પોલીસ સ્ટેશનમાંથી કલમ 41A ની નોટિસ મળી છે જેમાં 3 દિવસમાં હાજર રહેવા કહ્યું છે. શું મારી ધરપકડ થશે?',
      'bn-IN': 'আমাকে থানা থেকে ধারা ৪১এ নোটিশ পাঠানো হয়েছে এবং ৩ দিনের মধ্যে হাজির হতে বলা হয়েছে। আমাকে কি গ্রেফতার করা হতে পারে?',
      'ta-IN': 'காவல் நிலையத்திலிருந்து பிரிவு 41A நோட்டீஸ் வந்துள்ளது, 3 நாட்களில் ஆஜராக வேண்டும் என கூறப்பட்டுள்ளது. என்னை கைது செய்ய வாய்ப்புள்ளதா?',
      'te-IN': 'పోలీస్ స్టేషన్ నుండి సెక్షన్ 41A నోటీసు వచ్చింది, 3 రోజుల్లో హాజరు కావాలని చెప్పారు. నన్ను అరెస్ట్ చేసే అవకాశం ఉందా?',
      'kn-IN': 'ಪೊಲೀಸ್ ಠಾಣೆಯಿಂದ ಸೆಕ್ಷನ್ 41ಎ ನೋಟಿಸ್ ಬಂದಿದ್ದು 3 ದಿನಗಳಲ್ಲಿ ಹಾಜರಾಗಲು ತಿಳಿಸಿದ್ದಾರೆ. ನನ್ನನ್ನು ಬಂಧಿಸಲಾಗುತ್ತದೆಯೇ?',
      'ml-IN': 'പോലീസ് സ്റ്റേഷനിൽ നിന്ന് സെക്ഷൻ 41A നോട്ടീസ് ലഭിച്ചു, 3 ദിവസത്തിനകം ഹാജരാകാൻ പറഞ്ഞിട്ടുണ്ട്. എന്നെ അറസ്റ്റ് ചെയ്യുമോ?',
      'pa-IN': 'ਮੈਨੂੰ ਪੁਲਿਸ ਥਾਣੇ ਤੋਂ ਧਾਰਾ 41A ਦਾ ਨੋਟਿਸ ਆਇਆ ਹੈ ਜਿਸ ਵਿੱਚ 3 ਦਿਨਾਂ ਅੰਦਰ ਹਾਜ਼ਰ ਹੋਣ ਲਈ ਕਿਹਾ ਗਿਆ ਹੈ। ਕੀ ਮੈਨੂੰ ਗ੍ਰਿਫ਼ਤਾਰ ਕੀਤਾ ਜਾ ਸਕਦਾ ਹੈ?',
      'or-IN': 'ମୋତେ ଥାନାରୁ ଧାରା ୪୧ଏ ନୋଟିସ୍ ଆସିଛି ଏବଂ ୩ ଦିନ ମଧ୍ୟରେ ହାଜର ହେବାକୁ କୁହାଯାଇଛି। ମୋତେ ଗିରଫ କରାଯିବ କି?',
      'as-IN': 'মোক আৰক্ষী থানাৰ পৰা ৪১এ ধাৰাৰ জাননী দিয়া হৈছে আৰু ৩ দিনৰ ভিতৰত হাজিৰ হ’বলৈ কোৱা হৈছে। মোক গ্ৰেপ্তাৰ কৰা হ’ব নেকি?',
      'ur-IN': 'مجھے پولیس اسٹیشن سے دفعہ 41A کا نوٹس ملا ہے جس میں 3 دن میں حاضر ہونے کو کہا گیا ہے۔ کیا مجھے گرفتار کیا جا سکتا ہے؟',
      'en-IN': 'I received a Section 41A notice from Cyber Crime police to appear in 3 days. Will I be arrested?',
    },
  },
  cyber: {
    id: 'cyber',
    label: '₹75K Bank Cyber Fraud',
    english: '₹75,000 debited from my bank account to an unknown UPI ID without OTP. Bank is refusing to help.',
    questions: {
      'hi-IN': 'मेरे बैंक खाते से बिना किसी ओटीपी के ₹75,000 अज्ञात यूपीआई खाते में कट गए हैं। बैंक वाले सहायता नहीं कर रहे हैं।',
      'mr-IN': 'माझ्या बँक खात्यातून कोणत्याही OTP शिवाय ₹७५,००० अज्ञात यूपीआय खात्यात कापले गेले आहेत. बँक सहकार्य करत नाही.',
      'gu-IN': 'મારા બેંક ખાતામાંથી કોઈ પણ ઓટીપી વગર ₹75,000 અજાણ્યા યુપીઆઈ ખાતામાં કપાઈ ગયા છે. બેંક સહાય કરતી નથી.',
      'bn-IN': 'আমার ব্যাংক অ্যাকাউন্ট থেকে কোনো ওটিপি ছাড়াই ₹৭৫,০০০ টাকা অপরিচিত ইউপিআই অ্যাকাউন্টে কেটে নেওয়া হয়েছে। ব্যাংক সাহায্য করছে না।',
      'ta-IN': 'எனது வங்கிக் கணக்கிலிருந்து ஓடிபி எதுவும் இன்றி ₹75,000 அடையாளம் தெரியாத யுபிஐ கணக்கிற்கு சென்றுவிட்டது. வங்கி உதவ மறுக்கிறது.',
      'te-IN': 'నా బ్యాంక్ ఖాతా నుండి ఎటువంటి ఓటీపీ లేకుండా ₹75,000 తెలియని యూపీఐ ఖాతాకు డెబిట్ అయ్యాయి. బ్యాంక్ సహకరించడం లేదు.',
      'kn-IN': 'ನನ್ನ ಬ್ಯಾಂಕ್ ಖಾತೆಯಿಂದ ಯಾವುದೇ ಒಟಿಪಿ ಇಲ್ಲದೆ ₹75,000 ಅಪರಿಚಿತ ಯುಪಿಐ ಖಾತೆಗೆ ಕಡಿತಗೊಂಡಿದೆ. ಬ್ಯಾಂಕ್ ಸಹಾಯ ಮಾಡುತ್ತಿಲ್ಲ.',
      'ml-IN': 'ഒടിപി ഇല്ലാതെ എൻ്റെ ബാങ്ക് അക്കൗണ്ടിൽ നിന്ന് ₹75,000 അജ്ഞാത യുപിഐ അക്കൗണ്ടിലേക്ക് പോയി. ബാങ്ക് സഹായിക്കുന്നില്ല.',
      'pa-IN': 'ਮੇਰੇ ਬੈਂਕ ਖਾਤੇ ਵਿੱਚੋਂ ਬਿਨਾਂ ਕਿਸੇ ਓਟੀਪੀ ਦੇ ₹75,000 ਕਿਸੇ ਅਣਪਛਾਤੇ ਯੂਪੀਆਈ ਖਾਤੇ ਵਿੱਚ ਕੱਟੇ ਗਏ ਹਨ। ਬੈਂਕ ਮਦਦ ਨਹੀਂ ਕਰ ਰਿਹਾ।',
      'or-IN': 'ମୋ ବ୍ୟାଙ୍କ ଖାତାରୁ ବିନା ଓଟିପିରେ ₹୭୫,୦୦୦ ଟଙ୍କା ଅଜଣା ୟୁପିଆଇ ଖାତାକୁ କଟିଯାଇଛି। ବ୍ୟାଙ୍କ ସାହାଯ୍ୟ କରୁନାହିଁ।',
      'as-IN': 'মোৰ বেংক একাউণ্টৰ পৰা কোনো অ’টিপি নোহোৱাকৈ ৭৫,০০০ টকা অজ্ঞাত ইউপিআই একাউণ্টলৈ কৰ্তন কৰা হৈছে। বেংকে সহায় কৰা নাই।',
      'ur-IN': 'میرے بینک اکاؤنٹ سے بغیر کسی او ٹی پی کے 75,000 روپے نامعلوم یو پی آئی اکاؤنٹ میں کٹ گئے ہیں۔ بینک مدد نہیں کر رہا ہے۔',
      'en-IN': '₹75,000 debited from my bank account to an unknown UPI ID without OTP. Bank is refusing to help.',
    },
  },
};

export function getPresetQuestion(promptKey: string, lang: LanguageCode): { text: string; trans: string } {
  const scenario = PRESET_SCENARIOS[promptKey];
  if (!scenario) {
    return {
      text: 'मेरे चेक बाउंस होने के बाद लीगल नोटिस मिला है।',
      trans: 'Cheque bounced legal notice received.',
    };
  }

  const effectiveLang = lang === 'indic-auto' ? 'hi-IN' : lang;
  const questionInLang = scenario.questions[effectiveLang] || scenario.questions['hi-IN'] || scenario.english;
  return {
    text: questionInLang,
    trans: scenario.english,
  };
}

// Build comprehensive legal brief for full voice readout
export function buildFullSpokenScript(plan: any, lang: LanguageCode): string {
  if (!plan) return '';
  const isEnglish = lang === 'en-IN';
  const explanation = !isEnglish && plan.plainExplanationLocal ? plan.plainExplanationLocal : plan.plainExplanation;

  let script = '';

  if (isEnglish) {
    script += `Legal situation assessment: ${plan.topic}. Governed under ${plan.statutoryAct}. `;
    script += `${explanation} `;
    if (plan.urgencyClock) {
      script += `Critical Timeline: ${plan.urgencyClock.deadlineText}. Warning: ${plan.urgencyClock.warning}. `;
    }
    if (plan.legalRights && plan.legalRights.length > 0) {
      script += `Your key legal rights under Indian law: `;
      plan.legalRights.forEach((r: string, idx: number) => {
        script += `${idx + 1}, ${r}. `;
      });
    }
    if (plan.roadmap && plan.roadmap.length > 0) {
      script += `Recommended action roadmap: `;
      plan.roadmap.forEach((step: any) => {
        script += `Step ${step.stepNumber}: ${step.title}. ${step.description} Timeframe: ${step.timeframe}. `;
      });
    }
    if (plan.immediateSteps) {
      if (plan.immediateSteps.dos?.length) {
        script += `Immediate steps to take: ${plan.immediateSteps.dos.join('. ')}. `;
      }
      if (plan.immediateSteps.donts?.length) {
        script += `What not to do: ${plan.immediateSteps.donts.join('. ')}. `;
      }
    }
  } else {
    // Comprehensive Indic spoken legal brief
    script += `कानूनी विश्लेषण: ${plan.topic}। लागू कानून: ${plan.statutoryAct}। `;
    script += `${explanation} `;
    if (plan.urgencyClock) {
      script += `समय सीमा: ${plan.urgencyClock.deadlineText}। चेतावनी: ${plan.urgencyClock.warning}। `;
    }
    if (plan.legalRights && plan.legalRights.length > 0) {
      script += `आपके कानूनी अधिकार: `;
      plan.legalRights.forEach((r: string, idx: number) => {
        script += `${idx + 1}, ${r}। `;
      });
    }
    if (plan.roadmap && plan.roadmap.length > 0) {
      script += `कार्ययोजना के कदम: `;
      plan.roadmap.forEach((step: any) => {
        script += `कदम ${step.stepNumber}: ${step.title}। ${step.description}। `;
      });
    }
    if (plan.immediateSteps) {
      if (plan.immediateSteps.dos?.length) {
        script += `तुरंत क्या करें: ${plan.immediateSteps.dos.join('। ')}। `;
      }
      if (plan.immediateSteps.donts?.length) {
        script += `क्या न करें: ${plan.immediateSteps.donts.join('। ')}। `;
      }
    }
  }

  return script.trim();
}


