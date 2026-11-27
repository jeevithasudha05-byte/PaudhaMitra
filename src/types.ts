export type Language = 'en' | 'kn' | 'ta' | 'hi';

export type PresetId = 'tomato_spots' | 'chili_curl' | 'lemon_yellow' | 'stem_soil';

export type SeverityLevel = 'Low' | 'Moderate' | 'High';

export interface OrganicRemedy {
  title: string;
  ingredients: string;
  preparationAndUse: string;
}

export interface RecoveryMilestone {
  day: 'Day 1' | 'Day 3' | 'Day 7';
  dayLabel: string;
  title: string;
  instruction: string;
}

export interface DecisionMetadata {
  sampleType: 'leaf' | 'stem' | 'soil' | 'other';
  confidence: number;
  requiresHumanReview: boolean;
}

export interface DiagnosisResult {
  id: string;
  timestamp: number;
  language: Language;
  sampleType: 'leaf' | 'stem' | 'soil' | 'plant';
  cropOrSampleName: string;
  issueName: string;
  severity: SeverityLevel;
  severityLabel: string;
  confidence: number;
  summary: string;
  visibleSymptoms: string[];
  organicRemedy: OrganicRemedy;
  agriculturalTreatment: string[];
  preventiveCare: string[];
  recoveryPlan: RecoveryMilestone[];
  spraySuitable: boolean;
  source?: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
  decisionMetadata?: DecisionMetadata;
  thumbnailDataUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface WeatherAdvice {
  locationName: string;
  temperatureC: number;
  humidityPct: number;
  rainProbability24h: number;
  precipitationMm24h: number;
  isRainRisk: boolean;
  updatedAt: number;
}
