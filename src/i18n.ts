import { Language, PresetId } from './types';

export interface LanguageOption {
  code: Language;
  pillLabel: string;
  cardNative: string;
  cardEnglish: string;
  greeting: string;
  speechLang: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'kn',
    pillLabel: 'ಕನ್ನಡ',
    cardNative: 'ಕನ್ನಡ',
    cardEnglish: 'Kannada',
    greeting: 'ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರ! 🌱',
    speechLang: 'kn-IN',
  },
  {
    code: 'ta',
    pillLabel: 'தமிழ்',
    cardNative: 'தமிழ்',
    cardEnglish: 'Tamil',
    greeting: 'வணக்கம் விவசாய நண்பரே! 🌱',
    speechLang: 'ta-IN',
  },
  {
    code: 'hi',
    pillLabel: 'हिन्दी',
    cardNative: 'हिन्दी',
    cardEnglish: 'Hindi',
    greeting: 'नमस्ते किसान मित्र! 🙏',
    speechLang: 'hi-IN',
  },
  {
    code: 'en',
    pillLabel: 'EN',
    cardNative: 'English',
    cardEnglish: 'English',
    greeting: 'Welcome, Farmer Friend! 🌱',
    speechLang: 'en-IN',
  },
];

export const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

export interface UIStrings {
  headerSubtitle: string;
  heroTicker: string;
  heroGreeting: string;
  heroTitle: string;
  heroSubtitle: string;
  heroChooseLang: string;
  featureScan: string;
  featureOrganic: string;
  featureWhatsapp: string;
  heroCta: string;
  howItWorksTitle: string;
  howStep1Title: string;
  howStep1Desc: string;
  howStep2Title: string;
  howStep2Desc: string;
  howStep3Title: string;
  howStep3Desc: string;
  uploadTitle: string;
  takePhotoBtn: string;
  uploadImageBtn: string;
  uploadHelper: string;
  retakeReplaceBtn: string;
  clearPhotoBtn: string;
  samplePresetsTitle: string;
  presets: Record<PresetId, string>;
  notesLabel: string;
  notesPlaceholder: string;
  voiceInputBtn: string;
  voiceListeningBtn: string;
  voiceUnsupported: string;
  diagnoseBtn: string;
  diagnosingBtn: string;
  uploadPromptError: string;
  diagnosisError: string;
  retryBtn: string;
  sampleTypeLabels: Record<'leaf' | 'stem' | 'soil' | 'plant', string>;
  sampleShortLabels: Record<'leaf' | 'stem' | 'soil' | 'other', string>;
  verifiedSamplePrefix: string;
  routingConfidenceSuffix: string;
  humanReviewTitle: string;
  humanReviewDesc: string;
  confidenceLabel: string;
  listenBtn: string;
  generatingVoiceBtn: string;
  stopListenBtn: string;
  symptomsTitle: string;
  organicRemedyTitle: string;
  ingredientsLabel: string;
  preparationLabel: string;
  agriTreatmentTitle: string;
  preventiveCareTitle: string;
  weatherTitle: string;
  weatherUseGps: string;
  weatherGpsLoading: string;
  weatherClearAlert: string;
  weatherRainAlert: string;
  weatherSoilAlert: string;
  weatherTempLabel: string;
  weatherHumidityLabel: string;
  weatherRainChanceLabel: string;
  weatherLoading: string;
  recoveryTitle: string;
  recoverySubtitle: string;
  recoveryDoneCount: string;
  kvkButton: string;
  whatsappBtn: string;
  whatsappCopiedToast: string;
  footerAdvisory: string;
  historyTitle: string;
  historyEmpty: string;
  historyClearBtn: string;
  chatBadgeLabel: string;
  chatHeaderTitle: string;
  chatHeaderSubtitle: string;
  chatAutoVoiceOn: string;
  chatAutoVoiceOff: string;
  chatActiveContextPrefix: string;
  chatWelcomeMessage: string;
  chatQuickQuestions: [string, string, string];
  chatInputPlaceholder: string;
  chatListeningPlaceholder: string;
  chatRecordingBanner: string;
  chatStopSendBtn: string;
  chatReplayBtn: string;
  chatSendingText: string;
  chatNetworkError: string;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    headerSubtitle: 'Instant AI Plant Doctor for Indian Crops & Gardens',
    heroTicker: 'ನಮಸ್ಕಾರ • வணக்கம் • नमस्ते • Welcome',
    heroGreeting: 'Namaste, Farmer Friend!',
    heroTitle: 'Your AI Crop & Soil Doctor',
    heroSubtitle:
      'Snap a leaf, stem, or soil photo to get instant pest & disease diagnosis, Indian organic remedies, and local spray weather advice in Kannada, Tamil, Hindi, and English.',
    heroChooseLang: 'Choose your language',
    featureScan: '📸 Instant Photo Scan',
    featureOrganic: '🌿 Indian Organic Remedies',
    featureWhatsapp: '💬 1-Tap WhatsApp Share',
    heroCta: 'Start Crop & Soil Check ↓',
    howItWorksTitle: 'How It Works (3 Simple Steps)',
    howStep1Title: '1. Snap Leaf, Stem or Soil',
    howStep1Desc: 'Take a bright daylight close-up or pick a sample crop below.',
    howStep2Title: '2. AI KVK Agronomist Scan',
    howStep2Desc: 'Identifies pests, fungal spots, nutrient deficits, or soil rot.',
    howStep3Title: '3. Organic Remedy & 7-Day Plan',
    howStep3Desc: 'Get Neem/buttermilk recipes, weather alerts & recovery steps.',
    uploadTitle: 'Plant Leaf, Stem, or Soil Photo',
    takePhotoBtn: 'Take Photo',
    uploadImageBtn: 'Upload Image',
    uploadHelper: 'Close-up of leaf spots, stem rot, pests, or soil texture & moisture in daylight',
    retakeReplaceBtn: 'Retake / Replace',
    clearPhotoBtn: 'Remove',
    samplePresetsTitle: 'Or try a quick sample photo:',
    presets: {
      tomato_spots: 'Tomato Leaf Spots',
      chili_curl: 'Chili Curled Leaf',
      lemon_yellow: 'Lemon Yellow Leaf',
      stem_soil: 'Stem Rot / Soil Check',
    },
    notesLabel: 'Extra Symptoms or Crop Details (Optional)',
    notesPlaceholder: 'E.g. Leaves turning yellow since 3 days, watered every morning...',
    voiceInputBtn: 'Speak',
    voiceListeningBtn: 'Listening...',
    voiceUnsupported: 'Voice typing works best in Chrome/Edge on Android or Desktop.',
    diagnoseBtn: 'Diagnose Plant',
    diagnosingBtn: 'Checking Crop & Soil Health...',
    uploadPromptError: 'Please take a photo, upload an image, or tap one of the 4 sample photos first.',
    diagnosisError: 'Network error, please try again.',
    retryBtn: 'Retry',
    sampleTypeLabels: {
      leaf: 'Leaf Sample',
      stem: 'Stem Sample',
      soil: 'Soil Sample',
      plant: 'Plant Sample',
    },
    sampleShortLabels: {
      leaf: 'Leaf',
      stem: 'Stem',
      soil: 'Soil',
      other: 'Other',
    },
    verifiedSamplePrefix: 'Verified Sample',
    routingConfidenceSuffix: 'Routing Confidence',
    humanReviewTitle: 'KVK Agronomist Review Recommended',
    humanReviewDesc:
      'Due to high crop risk or lower visual certainty, please confirm this diagnosis with your local Krishi Vigyan Kendra (KVK) expert before applying any chemical treatments.',
    confidenceLabel: 'Confidence',
    listenBtn: 'Listen 🔊',
    generatingVoiceBtn: 'Generating Voice...',
    stopListenBtn: 'Stop ⏹',
    symptomsTitle: 'Visible Symptoms',
    organicRemedyTitle: 'Local Indian Organic / Home Remedy',
    ingredientsLabel: 'Ingredients',
    preparationLabel: 'How to Prepare & Apply',
    agriTreatmentTitle: 'Targeted Agricultural Treatment',
    preventiveCareTitle: 'Preventive Care Tips',
    weatherTitle: 'Smart Weather Spray Advisor',
    weatherUseGps: 'Use My GPS',
    weatherGpsLoading: 'Locating...',
    weatherClearAlert: '☀️ Clear for 24h — Ideal time to spray Neem Oil / Buttermilk',
    weatherRainAlert: '🌧️ Rain Alert — Delay foliar spray to avoid wash-off',
    weatherSoilAlert: '💧 Check soil drainage before watering or drenching roots',
    weatherTempLabel: 'Temp',
    weatherHumidityLabel: 'Humidity',
    weatherRainChanceLabel: '24h Rain',
    weatherLoading: 'Checking local sky & spray conditions...',
    recoveryTitle: '7-Day Recovery Action Checklist',
    recoverySubtitle: 'Tap each milestone as you care for your crop',
    recoveryDoneCount: 'completed',
    kvkButton: '📍 Find Nearest Krishi Vigyan Kendra (KVK)',
    whatsappBtn: 'Copy Care Plan for WhatsApp',
    whatsappCopiedToast: 'Copied! Ready to paste in WhatsApp',
    footerAdvisory:
      'ICAR / KVK Advisory Note: PaudhaMitra provides AI-assisted guidance for common Indian crop, terrace garden, and soil issues. For widespread farm outbreaks or chemical dosing, always consult your nearest Krishi Vigyan Kendra (KVK) officer.',
    historyTitle: 'Recent Scans History',
    historyEmpty: 'Your diagnosed plants and soil checks will appear here.',
    historyClearBtn: 'Clear History',
    chatBadgeLabel: 'Ask PaudhaMitra',
    chatHeaderTitle: 'PaudhaMitra',
    chatHeaderSubtitle: 'KVK AI Crop & Soil Advisor',
    chatAutoVoiceOn: 'Auto-Voice: ON',
    chatAutoVoiceOff: 'Auto-Voice: OFF',
    chatActiveContextPrefix: 'Discussing',
    chatWelcomeMessage:
      'Namaste! I am PaudhaMitra, your friendly crop & soil doctor. Ask me anything by typing or tapping the mic to speak in your language!',
    chatQuickQuestions: [
      'How do I mix 1500 ppm Neem oil?',
      'Is sour buttermilk spray safe for tomatoes?',
      'How often should I water recovering plants?',
    ],
    chatInputPlaceholder: 'Ask about pests, Neem spray, soil...',
    chatListeningPlaceholder: 'Speak now... tap Stop & Send when finished',
    chatRecordingBanner: 'Listening continuously — tap Stop & Send when done',
    chatStopSendBtn: 'Stop & Send ⏹',
    chatReplayBtn: 'Listen',
    chatSendingText: 'Thinking...',
    chatNetworkError: 'Network error, please try again.',
  },
  kn: {
    headerSubtitle: 'ಭಾರತೀಯ ಬೆಳೆಗಳು ಮತ್ತು ತೋಟಗಳಿಗಾಗಿ ತಕ್ಷಣದ AI ಸಸ್ಯ ವೈದ್ಯ',
    heroTicker: 'ನಮಸ್ಕಾರ • வணக்கம் • नमस्ते • Welcome',
    heroGreeting: 'ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರ!',
    heroTitle: 'ನಿಮ್ಮ AI ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿನ ವೈದ್ಯ',
    heroSubtitle:
      'ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಮಣ್ಣಿನ ಫೋಟೋ ತೆಗೆದು ಕನ್ನಡ, ತಮಿಳು, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ತಕ್ಷಣದ ರೋಗ ಪತ್ತೆ, ದೇಸಿ ಸಾವಯವ ಪರಿಹಾರಗಳು ಮತ್ತು ಹವಾಮಾನ ಸ್ಪ್ರೇ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    heroChooseLang: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    featureScan: '📸 ತಕ್ಷಣದ ಫೋಟೋ ಸ್ಕ್ಯಾನ್',
    featureOrganic: '🌿 ಭಾರತೀಯ ಸಾವಯವ ಮದ್ದು',
    featureWhatsapp: '💬 1-ಟ್ಯಾಪ್ WhatsApp ಹಂಚಿಕೆ',
    heroCta: 'ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ ↓',
    howItWorksTitle: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ (3 ಸುಲಭ ಹಂತಗಳು)',
    howStep1Title: '1. ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಮಣ್ಣಿನ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    howStep1Desc: 'ಬೆಳಕಿನಲ್ಲಿ ಹತ್ತಿರದ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಕೆಳಗಿನ ಮಾದರಿ ಆಯ್ಕೆಮಾಡಿ.',
    howStep2Title: '2. AI KVK ಕೃಷಿ ತಜ್ಞರ ಪರೀಕ್ಷೆ',
    howStep2Desc: 'ಕೀಟ, ಶಿಲೀಂಧ್ರ ಚುಕ್ಕೆ, ಪೋಷಕಾಂಶ ಕೊರತೆ ಅಥವಾ ಮಣ್ಣಿನ ಕೊಳೆತವನ್ನು ಗುರುತಿಸುತ್ತದೆ.',
    howStep3Title: '3. ಸಾವಯವ ಪರಿಹಾರ ಮತ್ತು 7 ದಿನದ ಯೋಜನೆ',
    howStep3Desc: 'ಬೇವಿನ ಎಣ್ಣೆ/ಮಜ್ಜಿಗೆ ದ್ರಾವಣ, ಮಳೆ ಎಚ್ಚರಿಕೆ ಮತ್ತು ಚೇತರಿಕೆ ಹಂತಗಳನ್ನು ಪಡೆಯಿರಿ.',
    uploadTitle: 'ಸಸ್ಯದ ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಮಣ್ಣಿನ ಫೋಟೋ',
    takePhotoBtn: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
    uploadImageBtn: 'ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    uploadHelper: 'ಬೆಳಕಿನಲ್ಲಿ ಎಲೆಯ ಚುಕ್ಕೆಗಳು, ಕಾಂಡ ಕೊಳೆತ, ಕೀಟಗಳು ಅಥವಾ ಮಣ್ಣಿನ ತೇವಾಂಶದ ಹತ್ತಿರದ ಫೋಟೋ',
    retakeReplaceBtn: 'ಬೇರೆ ಫೋಟೋ ಹಾಕಿ',
    clearPhotoBtn: 'ತೆಗೆದುಹಾಕಿ',
    samplePresetsTitle: 'ಅಥವಾ ಮಾದರಿ ಫೋಟೋವನ್ನು ಪ್ರಯತ್ನಿಸಿ:',
    presets: {
      tomato_spots: 'ಟೊಮೆಟೊ ಎಲೆ ಚುಕ್ಕೆ',
      chili_curl: 'ಮೆಣಸಿನಕಾಯಿ ಎಲೆ ಮುರುಟು',
      lemon_yellow: 'ನಿಂಬೆ ಹಳದಿ ಎಲೆ',
      stem_soil: 'ಕಾಂಡ ಕೊಳೆತ / ಮಣ್ಣು ಪರೀಕ್ಷೆ',
    },
    notesLabel: 'ಹೆಚ್ಚುವರಿ ಲಕ್ಷಣಗಳು ಅಥವಾ ಬೆಳೆ ವಿವರ (ಐಚ್ಛಿಕ)',
    notesPlaceholder: 'ಉದಾ: 3 ದಿನಗಳಿಂದ ಎಲೆ ಹಳದಿಯಾಗುತ್ತಿದೆ, ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ ನೀರು ಹಾಕುತ್ತೇನೆ...',
    voiceInputBtn: 'ಮಾತನಾಡಿ',
    voiceListeningBtn: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
    voiceUnsupported: 'ಧ್ವನಿ ಟೈಪಿಂಗ್ Android ಅಥವಾ Desktop Chrome ನಲ್ಲಿ ಉತ್ತಮವಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
    diagnoseBtn: 'ಸಸ್ಯವನ್ನು ಪರೀಕ್ಷಿಸಿ',
    diagnosingBtn: 'ಬೆಳೆ ಮತ್ತು ಮಣ್ಣನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    uploadPromptError: 'ದಯವಿಟ್ಟು ಮೊದಲು ಫೋಟೋ ತೆಗೆಯಿರಿ, ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಮಾದರಿ ಫೋಟೋವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    diagnosisError: 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ, ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    retryBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    sampleTypeLabels: {
      leaf: 'ಎಲೆ ಮಾದರಿ',
      stem: 'ಕಾಂಡ ಮಾದರಿ',
      soil: 'ಮಣ್ಣಿನ ಮಾದರಿ',
      plant: 'ಸಸ್ಯ ಮಾದರಿ',
    },
    sampleShortLabels: {
      leaf: 'ಎಲೆ',
      stem: 'ಕಾಂಡ',
      soil: 'ಮಣ್ಣು',
      other: 'ಇತರೆ',
    },
    verifiedSamplePrefix: 'ಪರಿಶೀಲಿಸಿದ ಮಾದರಿ',
    routingConfidenceSuffix: 'ರೂಟಿಂಗ್ ವಿಶ್ವಾಸ',
    humanReviewTitle: 'KVK ಕೃಷಿ ತಜ್ಞರ ಪರಿಶೀಲನೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ',
    humanReviewDesc:
      'ಬೆಳೆಗೆ ಹೆಚ್ಚಿನ ಅಪಾಯ ಅಥವಾ ಕಡಿಮೆ ಚಿತ್ರ ಸ್ಪಷ್ಟತೆ ಇರುವುದರಿಂದ, ಯಾವುದೇ ರಾಸಾಯನಿಕ ಔಷಧಿ ಬಳಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ ದೃಢಪಡಿಸಿಕೊಳ್ಳಿ.',
    confidenceLabel: 'ನಿಖರತೆ',
    listenBtn: 'ಕೇಳಿ 🔊',
    generatingVoiceBtn: 'ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
    stopListenBtn: 'ನಿಲ್ಲಿಸಿ ⏹',
    symptomsTitle: 'ಕಾಣಿಸುವ ಲಕ್ಷಣಗಳು',
    organicRemedyTitle: 'ಸ್ಥಳೀಯ ಭಾರತೀಯ ಸಾವಯವ / ಮನೆ ಮದ್ದು',
    ingredientsLabel: 'ಬೇಕಾಗುವ ಸಾಮಗ್ರಿಗಳು',
    preparationLabel: 'ತಯಾರಿಸುವ ಮತ್ತು ಸಿಂಪಡಿಸುವ ವಿಧಾನ',
    agriTreatmentTitle: 'ನಿರ್ದಿಷ್ಟ ಕೃಷಿ ಚಿಕಿತ್ಸೆ',
    preventiveCareTitle: 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಕ್ರಮಗಳು',
    weatherTitle: 'ಸ್ಮಾರ್ಟ್ ಹವಾಮಾನ ಸ್ಪ್ರೇ ಸಲಹೆಗಾರ',
    weatherUseGps: 'ನನ್ನ GPS ಬಳಸಿ',
    weatherGpsLoading: 'ಸ್ಥಳ ಹುಡುಕುತ್ತಿದೆ...',
    weatherClearAlert: '☀️ ಮುಂದಿನ 24 ಗಂಟೆ ಶುಭ್ರವಾಗಿದೆ — ಬೇವಿನ ಎಣ್ಣೆ / ಮಜ್ಜಿಗೆ ಸಿಂಪಡಿಸಲು ಸೂಕ್ತ ಸಮಯ',
    weatherRainAlert: '🌧️ ಮಳೆ ಎಚ್ಚರಿಕೆ — ಮದ್ದು ಕೊಚ್ಚಿ ಹೋಗದಂತೆ ಸ್ಪ್ರೇ ಮುಂದೂಡಿ',
    weatherSoilAlert: '💧 ನೀರು ಹಾಕುವ ಮೊದಲು ಮಣ್ಣಿನ ಬಸಿದುಹೋಗುವಿಕೆ ಪರಿಶೀಲಿಸಿ',
    weatherTempLabel: 'ತಾಪಮಾನ',
    weatherHumidityLabel: 'ಆರ್ದ್ರತೆ',
    weatherRainChanceLabel: '24ಗಂ ಮಳೆ',
    weatherLoading: 'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    recoveryTitle: '7-ದಿನದ ಚೇತರಿಕೆ ಕ್ರಿಯಾ ಪಟ್ಟಿ',
    recoverySubtitle: 'ಬೆಳೆಯ ಆರೈಕೆ ಮಾಡಿದಂತೆ ಪ್ರತಿಯೊಂದು ಹಂತವನ್ನು ಟಿಕ್ ಮಾಡಿ',
    recoveryDoneCount: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    kvkButton: '📍 ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಹುಡುಕಿ',
    whatsappBtn: 'WhatsApp ಗಾಗಿ ಆರೈಕೆ ಯೋಜನೆ ನಕಲಿಸಿ',
    whatsappCopiedToast: 'ನಕಲಿಸಲಾಗಿದೆ! WhatsApp ನಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ',
    footerAdvisory:
      'ICAR / KVK ಸಲಹಾ ಸೂಚನೆ: PaudhaMitra ಸಾಮಾನ್ಯ ಭಾರತೀಯ ಬೆಳೆ, ತಾರಸಿ ತೋಟ ಮತ್ತು ಮಣ್ಣಿನ ಸಮಸ್ಯೆಗಳಿಗೆ AI ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ. ತೀವ್ರ ರೋಗ ಹರಡುವಿಕೆಗೆ ಹತ್ತಿರದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    historyTitle: 'ಇತ್ತೀಚಿನ ಪರೀಕ್ಷೆಗಳ ಇತಿಹಾಸ',
    historyEmpty: 'ನೀವು ಪರೀಕ್ಷಿಸಿದ ಸಸ್ಯಗಳು ಮತ್ತು ಮಣ್ಣಿನ ವರದಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    historyClearBtn: 'ಇತಿಹಾಸ ಅಳಿಸಿ',
    chatBadgeLabel: 'PaudhaMitra ಕೇಳಿ',
    chatHeaderTitle: 'PaudhaMitra',
    chatHeaderSubtitle: 'KVK AI ಬೆಳೆ ಮತ್ತು ಮಣ್ಣು ಸಲಹೆಗಾರ',
    chatAutoVoiceOn: 'ಸ್ವಯಂ-ಧ್ವನಿ: ON',
    chatAutoVoiceOff: 'ಸ್ವಯಂ-ಧ್ವನಿ: OFF',
    chatActiveContextPrefix: 'ವಿಷಯ',
    chatWelcomeMessage:
      'ನಮಸ್ಕಾರ! ನಾನು PaudhaMitra, ನಿಮ್ಮ ಬೆಳೆ ಮತ್ತು ಮಣ್ಣಿನ ಮಿತ್ರ. ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ಕನ್ನಡದಲ್ಲಿ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ!',
    chatQuickQuestions: [
      '1500 ppm ಬೇವಿನ ಎಣ್ಣೆಯನ್ನು ಹೇಗೆ ಬೆರೆಸಬೇಕು?',
      'ಟೊಮೆಟೊಗೆ ಹುಳಿ ಮಜ್ಜಿಗೆ ಸಿಂಪಡಣೆ ಸುರಕ್ಷಿತವೇ?',
      'ಚೇತರಿಸಿಕೊಳ್ಳುತ್ತಿರುವ ಗಿಡಗಳಿಗೆ ಎಷ್ಟು ಬಾರಿ ನೀರು ಹಾಕಬೇಕು?',
    ],
    chatInputPlaceholder: 'ಕೀಟ, ಬೇವಿನ ಎಣ್ಣೆ, ಮಣ್ಣಿನ ಬಗ್ಗೆ ಕೇಳಿ...',
    chatListeningPlaceholder: 'ಈಗ ಮಾತನಾಡಿ... ಮುಗಿದ ನಂತರ ನಿಲ್ಲಿಸಿ & ಕಳುಹಿಸಿ ಒತ್ತಿ',
    chatRecordingBanner: 'ನಿರಂತರವಾಗಿ ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ — ಮುಗಿದಾಗ ನಿಲ್ಲಿಸಿ & ಕಳುಹಿಸಿ ಒತ್ತಿ',
    chatStopSendBtn: 'ನಿಲ್ಲಿಸಿ & ಕಳುಹಿಸಿ ⏹',
    chatReplayBtn: 'ಕೇಳಿ',
    chatSendingText: 'ಯೋಚಿಸುತ್ತಿದೆ...',
    chatNetworkError: 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ, ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
  ta: {
    headerSubtitle: 'இந்திய பயிர்கள் மற்றும் தோட்டங்களுக்கான உடனடி AI தாவர மருத்துவர்',
    heroTicker: 'ನಮಸ್ಕಾರ • வணக்கம் • नमस्ते • Welcome',
    heroGreeting: 'வணக்கம் விவசாய நண்பரே!',
    heroTitle: 'உங்கள் AI பயிர் & மண் மருத்துவர்',
    heroSubtitle:
      'இலை, தண்டு அல்லது மண்ணின் புகைப்படத்தை எடுத்து தமிழ், கன்னடம், இந்தி மற்றும் ஆங்கிலத்தில் உடனடி நோய் கண்டறிதல், இயற்கை மருந்துகள் மற்றும் வானிலை தெளிப்பு ஆலோசனையைப் பெறுங்கள்.',
    heroChooseLang: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    featureScan: '📸 உடனடி புகைப்பட ஆய்வு',
    featureOrganic: '🌿 இந்திய இயற்கை மருந்துகள்',
    featureWhatsapp: '💬 1-தட்டல் WhatsApp பகிர்வு',
    heroCta: 'பயிர் & மண் பரிசோதனையைத் தொடங்குங்கள் ↓',
    howItWorksTitle: 'இது எப்படி வேலை செய்கிறது (3 எளிய படிகள்)',
    howStep1Title: '1. இலை, தண்டு அல்லது மண்ணை படம் பிடிக்கவும்',
    howStep1Desc: 'பகல் வெளிச்சத்தில் தெளிவான படம் எடுக்கவும் அல்லது மாதிரியைத் தேர்ந்தெடுக்கவும்.',
    howStep2Title: '2. AI KVK வேளாண் நிபுணர் ஆய்வு',
    howStep2Desc: 'பூச்சி, பூஞ்சை புள்ளிகள், ஊட்டச்சத்து குறைபாடு அல்லது வேர் அழுகலைக் கண்டறியும்.',
    howStep3Title: '3. இயற்கை தீர்வு & 7-நாள் திட்டம்',
    howStep3Desc: 'வேப்ப எண்ணெய்/மோர் கரைசல், மழை எச்சரிக்கை & மீட்பு படிகளைப் பெறுங்கள்.',
    uploadTitle: 'தாவர இலை, தண்டு அல்லது மண் புகைப்படம்',
    takePhotoBtn: 'புகைப்படம் எடு',
    uploadImageBtn: 'படம் பதிவேற்று',
    uploadHelper: 'பகல் வெளிச்சத்தில் இலை புள்ளிகள், தண்டு அழுகல், பூச்சிகள் அல்லது மண்ணின் ஈரப்பதத்தின் நெருக்கமான படம்',
    retakeReplaceBtn: 'மாற்றி எடு',
    clearPhotoBtn: 'அகற்று',
    samplePresetsTitle: 'அல்லது மாதிரி படத்தை முயற்சிக்கவும்:',
    presets: {
      tomato_spots: 'தக்காளி இலைப் புள்ளி',
      chili_curl: 'மிளகாய் இலை சுருட்டு',
      lemon_yellow: 'எலுமிச்சை மஞ்சள் இலை',
      stem_soil: 'தண்டு அழுகல் / மண் ஆய்வு',
    },
    notesLabel: 'கூடுதல் அறிகுறிகள் அல்லது பயிர் விவரம் (விருப்பம்)',
    notesPlaceholder: 'எ.கா: 3 நாட்களாக இலைகள் மஞ்சளாகின்றன, தினமும் காலை தண்ணீர் ஊற்றுகிறேன்...',
    voiceInputBtn: 'பேசு',
    voiceListeningBtn: 'கேட்கிறது...',
    voiceUnsupported: 'குரல் தட்டச்சு Android அல்லது Desktop Chrome-இல் சிறப்பாக செயல்படும்.',
    diagnoseBtn: 'தாவரத்தை பரிசோதி',
    diagnosingBtn: 'பயிர் மற்றும் மண் நலம் பரிசோதிக்கப்படுகிறது...',
    uploadPromptError: 'முதலில் புகைப்படம் எடுக்கவும், படம் பதிவேற்றவும் அல்லது 4 மாதிரிகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்.',
    diagnosisError: 'நெட்வொர்க் பிழை, தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
    retryBtn: 'மீண்டும் முயற்சி',
    sampleTypeLabels: {
      leaf: 'இலை மாதிரி',
      stem: 'தண்டு மாதிரி',
      soil: 'மண் மாதிரி',
      plant: 'தாவர மாதிரி',
    },
    sampleShortLabels: {
      leaf: 'இலை',
      stem: 'தண்டு',
      soil: 'மண்',
      other: 'மற்றவை',
    },
    verifiedSamplePrefix: 'சரிபார்க்கப்பட்ட மாதிரி',
    routingConfidenceSuffix: 'வகைப்படுத்தல் நம்பிக்கை',
    humanReviewTitle: 'KVK வேளாண் நிபுணர் ஆய்வு பரிந்துரைக்கப்படுகிறது',
    humanReviewDesc:
      'பயிர் பாதிப்பு அபாயம் அதிகமாகவோ அல்லது படத் தெளிவு குறைவாகவோ உள்ளதால், ரசாயன மருந்துகளைப் பயன்படுத்துவதற்கு முன்பு அருகிலுள்ள KVK நிபுணரிடம் உறுதிப்படுத்திக் கொள்ளவும்.',
    confidenceLabel: 'நம்பகத்தன்மை',
    listenBtn: 'கேள் 🔊',
    generatingVoiceBtn: 'குரல் உருவாகிறது...',
    stopListenBtn: 'நிறுத்து ⏹',
    symptomsTitle: 'தென்படும் அறிகுறிகள்',
    organicRemedyTitle: 'உள்ளூர் இந்திய இயற்கை / வீட்டு மருத்துவம்',
    ingredientsLabel: 'தேவையான பொருட்கள்',
    preparationLabel: 'தயாரிக்கும் மற்றும் தெளிக்கும் முறை',
    agriTreatmentTitle: 'இலக்கு வேளாண் சிகிச்சை',
    preventiveCareTitle: 'தடுப்பு பராமரிப்பு குறிப்புகள்',
    weatherTitle: 'ஸ்மார்ட் வானிலை தெளிப்பு ஆலோசகர்',
    weatherUseGps: 'என் GPS பயன்படுத்து',
    weatherGpsLoading: 'இடம் தேடுகிறது...',
    weatherClearAlert: '☀️ 24 மணி நேரம் தெளிவான வானிலை — வேப்ப எண்ணெய் / மோர் தெளிக்க ஏற்ற நேரம்',
    weatherRainAlert: '🌧️ மழை எச்சரிக்கை — மருந்து கழுவிப் போகாமல் இருக்க தெளிப்பைத் தள்ளிப்போடுங்கள்',
    weatherSoilAlert: '💧 தண்ணீர் ஊற்றுவதற்கு முன் மண்ணின் வடிகால் வசதியை சரிபார்க்கவும்',
    weatherTempLabel: 'வெப்பம்',
    weatherHumidityLabel: 'ஈரப்பதம்',
    weatherRainChanceLabel: '24ம மழை',
    weatherLoading: 'உள்ளூர் வானிலை சரிபார்க்கப்படுகிறது...',
    recoveryTitle: '7-நாள் மீட்பு செயல் பட்டியல்',
    recoverySubtitle: 'பயிரை பராமரிக்கும் போது ஒவ்வொரு படியையும் டிக் செய்யவும்',
    recoveryDoneCount: 'முடிந்தது',
    kvkButton: '📍 அருகிலுள்ள வேளாண் அறிவியல் மையம் (KVK) கண்டறி',
    whatsappBtn: 'WhatsApp-க்கு பராமரிப்பு திட்டத்தை நகலெடு',
    whatsappCopiedToast: 'நகலெடுக்கப்பட்டது! WhatsApp-இல் ஒட்ட தயார்',
    footerAdvisory:
      'ICAR / KVK ஆலோசனை குறிப்பு: PaudhaMitra பொதுவான இந்திய பயிர், மாடித் தோட்டம் மற்றும் மண் பிரச்சினைகளுக்கு AI வழிகாட்டுதலை வழங்குகிறது. தீவிர நோய் தாக்குதலுக்கு அருகிலுள்ள KVK அதிகாரியை அணுகவும்.',
    historyTitle: 'சமீபத்திய ஆய்வு வரலாறு',
    historyEmpty: 'நீங்கள் பரிசோதித்த செடிகள் மற்றும் மண் ஆய்வுகள் இங்கே தோன்றும்.',
    historyClearBtn: 'வரலாற்றை அழி',
    chatBadgeLabel: 'PaudhaMitra கேள்',
    chatHeaderTitle: 'PaudhaMitra',
    chatHeaderSubtitle: 'KVK AI பயிர் & மண் ஆலோசகர்',
    chatAutoVoiceOn: 'தானியங்கி குரல்: ON',
    chatAutoVoiceOff: 'தானியங்கி குரல்: OFF',
    chatActiveContextPrefix: 'ஆய்வு',
    chatWelcomeMessage:
      'வணக்கம்! நான் PaudhaMitra, உங்கள் பயிர் மற்றும் மண் நண்பன். தமிழில் தட்டச்சு செய்தோ அல்லது மைக்கைத் தொட்டுப் பேசியோ எதுவும் கேளுங்கள்!',
    chatQuickQuestions: [
      '1500 ppm வேப்ப எண்ணெயை எப்படி கலப்பது?',
      'தக்காளிக்கு புளித்த மோர் தெளிப்பு பாதுகாப்பானதா?',
      'மீண்டு வரும் செடிகளுக்கு எத்தனை முறை தண்ணீர் ஊற்ற வேண்டும்?',
    ],
    chatInputPlaceholder: 'பூச்சி, வேப்ப எண்ணெய், மண் பற்றி கேளுங்கள்...',
    chatListeningPlaceholder: 'இப்போது பேசுங்கள்... முடிந்ததும் நிறுத்து & அனுப்பு அழுத்தவும்',
    chatRecordingBanner: 'தொடர்ந்து கேட்கிறது — முடிந்ததும் நிறுத்து & அனுப்பு அழுத்தவும்',
    chatStopSendBtn: 'நிறுத்து & அனுப்பு ⏹',
    chatReplayBtn: 'கேள்',
    chatSendingText: 'சிந்திக்கிறது...',
    chatNetworkError: 'நெட்வொர்க் பிழை, தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
  },
  hi: {
    headerSubtitle: 'भारतीय फसलों और बगीचों के लिए तुरंत AI पौधा डॉक्टर',
    heroTicker: 'ನಮಸ್ಕಾರ • வணக்கம் • नमस्ते • Welcome',
    heroGreeting: 'नमस्ते किसान मित्र!',
    heroTitle: 'आपका AI फसल और मिट्टी डॉक्टर',
    heroSubtitle:
      'पत्ती, तने या मिट्टी की फोटो खींचें और हिंदी, कन्नड़, तमिल और अंग्रेजी में तुरंत रोग पहचान, देसी जैविक उपचार और मौसम के अनुसार स्प्रे सलाह पाएं।',
    heroChooseLang: 'अपनी भाषा चुनें',
    featureScan: '📸 तुरंत फोटो स्कैन',
    featureOrganic: '🌿 भारतीय जैविक उपाय',
    featureWhatsapp: '💬 1-टैप WhatsApp शेयर',
    heroCta: 'फसल और मिट्टी जांच शुरू करें ↓',
    howItWorksTitle: 'यह कैसे काम करता है (3 आसान कदम)',
    howStep1Title: '1. पत्ती, तने या मिट्टी की फोटो लें',
    howStep1Desc: 'दिन की रोशनी में पास से फोटो लें या नीचे दिया नमूना चुनें।',
    howStep2Title: '2. AI KVK कृषि विशेषज्ञ जांच',
    howStep2Desc: 'कीट, फफूंद के धब्बे, पोषक तत्व की कमी या तना सड़न पहचानता है।',
    howStep3Title: '3. जैविक उपाय और 7-दिन की योजना',
    howStep3Desc: 'नीम तेल/खट्टी छाछ का नुस्खा, बारिश अलर्ट और सुधार के कदम पाएं।',
    uploadTitle: 'पौधे की पत्ती, तने या मिट्टी की फोटो',
    takePhotoBtn: 'फोटो खींचें',
    uploadImageBtn: 'फोटो चुनें',
    uploadHelper: 'दिन की रोशनी में पत्ती के धब्बे, तना सड़न, कीट या मिट्टी की नमी की पास से फोटो',
    retakeReplaceBtn: 'फोटो बदलें',
    clearPhotoBtn: 'हटाएं',
    samplePresetsTitle: 'या इन नमूना फोटो को आज़माएं:',
    presets: {
      tomato_spots: 'टमाटर पत्ती धब्बे',
      chili_curl: 'मिर्च पत्ता मरोड़',
      lemon_yellow: 'नींबू पीली पत्ती',
      stem_soil: 'तना सड़न / मिट्टी जांच',
    },
    notesLabel: 'अतिरिक्त लक्षण या फसल की जानकारी (वैकल्पिक)',
    notesPlaceholder: 'जैसे: 3 दिनों से पत्तियां पीली पड़ रही हैं, रोज सुबह पानी देते हैं...',
    voiceInputBtn: 'बोलें',
    voiceListeningBtn: 'सुन रहा है...',
    voiceUnsupported: 'बोलकर लिखने की सुविधा Android या Desktop Chrome में सबसे अच्छी चलती है।',
    diagnoseBtn: 'पौधे की जांच करें',
    diagnosingBtn: 'फसल और मिट्टी की जांच हो रही है...',
    uploadPromptError: 'कृपया पहले फोटो खींचें, इमेज अपलोड करें या नीचे से एक नमूना चुनें।',
    diagnosisError: 'नेटवर्क त्रुटि, कृपया पुनः प्रयास करें।',
    retryBtn: 'पुनः प्रयास करें',
    sampleTypeLabels: {
      leaf: 'पत्ती का नमूना',
      stem: 'तने का नमूना',
      soil: 'मिट्टी का नमूना',
      plant: 'पौधे का नमूना',
    },
    sampleShortLabels: {
      leaf: 'पत्ती',
      stem: 'तना',
      soil: 'मिट्टी',
      other: 'अन्य',
    },
    verifiedSamplePrefix: 'सत्यापित नमूना',
    routingConfidenceSuffix: 'रूटिंग विश्वास',
    humanReviewTitle: 'KVK कृषि विशेषज्ञ की समीक्षा अनुशंसित',
    humanReviewDesc:
      'फसल को अधिक जोखिम या कम दृश्य स्पष्टता के कारण, कोई भी रासायनिक उपचार करने से पहले कृपया अपने नजदीकी कृषि विज्ञान केंद्र (KVK) विशेषज्ञ से पुष्टि अवश्य करें।',
    confidenceLabel: 'सटीकता',
    listenBtn: 'सुनें 🔊',
    generatingVoiceBtn: 'आवाज़ तैयार हो रही है...',
    stopListenBtn: 'रोकें ⏹',
    symptomsTitle: 'दिखने वाले लक्षण',
    organicRemedyTitle: 'देसी भारतीय जैविक / घरेलू उपाय',
    ingredientsLabel: 'सामग्री',
    preparationLabel: 'बनाने और छिड़काव की विधि',
    agriTreatmentTitle: 'लक्षित कृषि उपचार',
    preventiveCareTitle: 'बचाव के उपाय',
    weatherTitle: 'स्मार्ट मौसम स्प्रे सलाहकार',
    weatherUseGps: 'मेरा GPS उपयोग करें',
    weatherGpsLoading: 'स्थान खोज रहा है...',
    weatherClearAlert: '☀️ 24 घंटे मौसम साफ — नीम तेल / छाछ छिड़काव का सही समय',
    weatherRainAlert: '🌧️ बारिश की चेतावनी — दवा बहने से बचाने के लिए स्प्रे टालें',
    weatherSoilAlert: '💧 पानी देने से पहले मिट्टी की जल निकासी जरूर जांचें',
    weatherTempLabel: 'तापमान',
    weatherHumidityLabel: 'नमी',
    weatherRainChanceLabel: '24घं बारिश',
    weatherLoading: 'स्थानीय मौसम और स्प्रे स्थिति जांची जा रही है...',
    recoveryTitle: '7-दिन सुधार कार्य सूची',
    recoverySubtitle: 'फसल की देखभाल करते हुए हर कदम पर टिक लगाएं',
    recoveryDoneCount: 'पूर्ण',
    kvkButton: '📍 नजदीकी कृषि विज्ञान केंद्र (KVK) खोजें',
    whatsappBtn: 'WhatsApp के लिए देखभाल योजना कॉपी करें',
    whatsappCopiedToast: 'कॉपी हो गया! WhatsApp पर भेजने के लिए तैयार',
    footerAdvisory:
      'ICAR / KVK सलाह: PaudhaMitra भारतीय फसलों, छत की बागवानी और मिट्टी की समस्याओं के लिए AI सहायता देता है। गंभीर प्रकोप के लिए अपने नजदीकी कृषि विज्ञान केंद्र (KVK) अधिकारी से सलाह लें।',
    historyTitle: 'पिछली जांच का इतिहास',
    historyEmpty: 'आपकी जांची गई फसलों और मिट्टी की रिपोर्ट यहां दिखेंगी।',
    historyClearBtn: 'इतिहास मिटाएं',
    chatBadgeLabel: 'PaudhaMitra से पूछें',
    chatHeaderTitle: 'PaudhaMitra',
    chatHeaderSubtitle: 'KVK AI फसल और मिट्टी सलाहकार',
    chatAutoVoiceOn: 'ऑटो-आवाज़: ON',
    chatAutoVoiceOff: 'ऑटो-आवाज़: OFF',
    chatActiveContextPrefix: 'जांच संदर्भ',
    chatWelcomeMessage:
      'नमस्ते! मैं PaudhaMitra हूं, आपका फसल और मिट्टी मित्र। टाइप करके या माइक दबाकर अपनी भाषा में कुछ भी पूछें!',
    chatQuickQuestions: [
      '1500 ppm नीम का तेल कैसे मिलाएं?',
      'क्या टमाटर के लिए खट्टी छाछ का स्प्रे सुरक्षित है?',
      'सुधरते पौधों को कितनी बार पानी देना चाहिए?',
    ],
    chatInputPlaceholder: 'कीट, नीम स्प्रे, मिट्टी के बारे में पूछें...',
    chatListeningPlaceholder: 'अब बोलें... पूरा होने पर रोकें और भेजें दबाएं',
    chatRecordingBanner: 'लगातार सुन रहा है — पूरा होने पर रोकें और भेजें दबाएं',
    chatStopSendBtn: 'रोकें और भेजें ⏹',
    chatReplayBtn: 'सुनें',
    chatSendingText: 'सोच रहा है...',
    chatNetworkError: 'नेटवर्क त्रुटि, कृपया पुनः प्रयास करें।',
  },
};
