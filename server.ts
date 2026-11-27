import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import type { Language } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const DECISIONS_MODEL = 'gemini-decision-1';
const TTS_MODEL = 'gemini-3.8-flash-tts';
const REQUEST_TIMEOUT_MS = 22000;
const TTS_TIMEOUT_MS = 30000;

const LANGUAGE_NAME_MAP: Record<Language, string> = {
  en: 'English (simple, warm Indian farmer-friendly English)',
  kn: 'Kannada (ಕನ್ನಡ - natural, warm rural Karnataka farmer-friendly Kannada)',
  ta: 'Tamil (தமிழ் - natural, warm Tamil Nadu farmer-friendly Tamil)',
  hi: 'Hindi (हिन्दी - natural, warm Indian farmer-friendly Hindi)',
};

const TTS_STYLE_MAP: Record<Language, string> = {
  en: 'Warm, reassuring, helpful Indian Krishi Vigyan Kendra agricultural advisor speaking clearly in gentle Indian English to a farmer.',
  kn: 'Warm, reassuring, helpful Karnataka Krishi Vigyan Kendra agricultural advisor speaking naturally and clearly in Kannada to a farmer.',
  ta: 'Warm, reassuring, helpful Tamil Nadu Krishi Vigyan Kendra agricultural advisor speaking naturally and clearly in Tamil to a farmer.',
  hi: 'Warm, reassuring, helpful Indian Krishi Vigyan Kendra agricultural advisor speaking naturally and clearly in Hindi to a farmer.',
};

const INVALID_PHOTO_GATE_MESSAGES: Record<Language, string> = {
  en: 'We could not clearly see a plant leaf, stem, or soil sample in this photo. Please retake a closer, well-lit daylight photo focused on the leaf, stem, or soil and try again.',
  kn: 'ಈ ಫೋಟೋದಲ್ಲಿ ಸಸ್ಯದ ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಮಣ್ಣು ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಹಗಲಿನ ಬೆಳಕಿನಲ್ಲಿ ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಮಣ್ಣಿನ ಹತ್ತಿರದ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  ta: 'இந்தப் படத்தில் செடியின் இலை, தண்டு அல்லது மண் தெளிவாகத் தெரியவில்லை. தயவுசெய்து பகல் வெளிச்சத்தில் இலை, தண்டு அல்லது மண்ணை நெருக்கமாகத் தெளிவான படம் எடுத்து மீண்டும் முயற்சிக்கவும்.',
  hi: 'इस फोटो में पौधे की पत्ती, तना या मिट्टी साफ दिखाई नहीं दे रही है। कृपया दिन की रोशनी में पत्ती, तने या मिट्टी की पास से साफ फोटो खींचकर दोबारा प्रयास करें।',
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getDecisionsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Request timed out after ${ms}ms`));
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    sampleType: {
      type: Type.STRING,
      description: "Must be one of: 'leaf', 'stem', 'soil', or 'plant'.",
    },
    cropOrSampleName: {
      type: Type.STRING,
      description: 'Identified crop or soil sample name in the selected language.',
    },
    issueName: {
      type: Type.STRING,
      description: 'Specific disease, pest, nutrient deficiency, or soil health status in the selected language.',
    },
    severity: {
      type: Type.STRING,
      description: "Must be exactly one of 'Low', 'Moderate', or 'High'.",
    },
    severityLabel: {
      type: Type.STRING,
      description: 'Localized label for Low, Moderate, or High severity in the selected language.',
    },
    confidence: {
      type: Type.INTEGER,
      description: 'Confidence percentage from 55 to 99.',
    },
    summary: {
      type: Type.STRING,
      description: '1-2 warm, clear sentences explaining the diagnosis in the selected language.',
    },
    visibleSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 concise bullet points describing visible symptoms in the selected language.',
    },
    organicRemedy: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        ingredients: { type: Type.STRING },
        preparationAndUse: { type: Type.STRING },
      },
      required: ['title', 'ingredients', 'preparationAndUse'],
      description: 'Practical Indian organic/home remedy (e.g. 1500 ppm Neem oil, sour buttermilk/chhaas, wood ash, vermicompost, Trichoderma).',
    },
    agriculturalTreatment: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 targeted KVK agricultural treatments in the selected language.',
    },
    preventiveCare: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 practical preventive care tips in the selected language.',
    },
    recoveryPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING, description: "Must be 'Day 1', 'Day 3', or 'Day 7'." },
          dayLabel: { type: Type.STRING, description: 'Localized day label (e.g., Day 1 / ದಿನ 1 / நாள் 1 / दिन 1).' },
          title: { type: Type.STRING },
          instruction: { type: Type.STRING },
        },
        required: ['day', 'dayLabel', 'title', 'instruction'],
      },
      description: 'Exactly 3 milestones for Day 1, Day 3, and Day 7.',
    },
    spraySuitable: {
      type: Type.BOOLEAN,
      description: 'True if foliar spray is part of care; false if soil drench / watering pause only.',
    },
  },
  required: [
    'sampleType',
    'cropOrSampleName',
    'issueName',
    'severity',
    'severityLabel',
    'confidence',
    'summary',
    'visibleSymptoms',
    'organicRemedy',
    'agriculturalTreatment',
    'preventiveCare',
    'recoveryPlan',
    'spraySuitable',
  ],
};

function sanitizeLanguage(lang: unknown): Language {
  if (lang === 'kn' || lang === 'ta' || lang === 'hi' || lang === 'en') {
    return lang;
  }
  return 'en';
}

function normalizeDiagnosisPayload(raw: Record<string, unknown>, language: Language) {
  const sampleType =
    raw.sampleType === 'leaf' ||
    raw.sampleType === 'stem' ||
    raw.sampleType === 'soil' ||
    raw.sampleType === 'plant'
      ? raw.sampleType
      : 'plant';

  const severity =
    raw.severity === 'Low' || raw.severity === 'Moderate' || raw.severity === 'High'
      ? raw.severity
      : 'Moderate';

  const confidenceNum = Number(raw.confidence);
  const confidence = Number.isFinite(confidenceNum)
    ? Math.max(50, Math.min(99, Math.round(confidenceNum)))
    : 88;

  const milestones = Array.isArray(raw.recoveryPlan) ? raw.recoveryPlan.slice(0, 3) : [];
  const defaultDays: Array<'Day 1' | 'Day 3' | 'Day 7'> = ['Day 1', 'Day 3', 'Day 7'];
  const normalizedPlan = defaultDays.map((day, index) => {
    const item = (milestones[index] ?? {}) as Record<string, unknown>;
    return {
      day,
      dayLabel: typeof item.dayLabel === 'string' && item.dayLabel.trim() ? item.dayLabel : day,
      title: typeof item.title === 'string' && item.title.trim() ? item.title : `${day} Care`,
      instruction:
        typeof item.instruction === 'string' && item.instruction.trim()
          ? item.instruction
          : 'Inspect plant and follow organic care steps.',
    };
  });

  const organicObj = (raw.organicRemedy ?? {}) as Record<string, unknown>;

  return {
    language,
    sampleType,
    cropOrSampleName:
      typeof raw.cropOrSampleName === 'string' && raw.cropOrSampleName.trim()
        ? raw.cropOrSampleName
        : 'Crop Sample',
    issueName:
      typeof raw.issueName === 'string' && raw.issueName.trim()
        ? raw.issueName
        : 'Plant Stress Observation',
    severity,
    severityLabel:
      typeof raw.severityLabel === 'string' && raw.severityLabel.trim()
        ? raw.severityLabel
        : severity,
    confidence,
    summary:
      typeof raw.summary === 'string' && raw.summary.trim()
        ? raw.summary
        : 'Careful organic care and monitoring will help your crop recover.',
    visibleSymptoms: Array.isArray(raw.visibleSymptoms)
      ? raw.visibleSymptoms.filter((s): s is string => typeof s === 'string').slice(0, 4)
      : [],
    organicRemedy: {
      title:
        typeof organicObj.title === 'string' && organicObj.title.trim()
          ? organicObj.title
          : '1500 ppm Neem Oil Organic Care',
      ingredients:
        typeof organicObj.ingredients === 'string' && organicObj.ingredients.trim()
          ? organicObj.ingredients
          : '30 ml 1500 ppm Neem oil + 10 L water + 5 ml mild soap',
      preparationAndUse:
        typeof organicObj.preparationAndUse === 'string' && organicObj.preparationAndUse.trim()
          ? organicObj.preparationAndUse
          : 'Mix thoroughly and spray on both sides of leaves during early morning or evening.',
    },
    agriculturalTreatment: Array.isArray(raw.agriculturalTreatment)
      ? raw.agriculturalTreatment.filter((s): s is string => typeof s === 'string').slice(0, 4)
      : [],
    preventiveCare: Array.isArray(raw.preventiveCare)
      ? raw.preventiveCare.filter((s): s is string => typeof s === 'string').slice(0, 4)
      : [],
    recoveryPlan: normalizedPlan,
    spraySuitable: typeof raw.spraySuitable === 'boolean' ? raw.spraySuitable : true,
  };
}

const SEVERITY_RUBRIC_CRITERIA = [
  'Healthy or minor cosmetic issue with low crop risk.',
  'Moderate pest, disease, or nutrient stress requiring treatment.',
  'Severe crop or root-collar threat with high risk of plant loss.',
];

async function runDecisionGate(
  decisionsAi: GoogleGenAI,
  imageBase64: string,
  mimeType: string,
  notes: string
) {
  const inputBlocks: Array<
    | { type: 'image'; data: string; mime_type: string; resolution: 'low' | 'medium' | 'high' | 'ultra_high' }
    | { type: 'text'; text: string }
  > = [
    {
      type: 'image',
      data: imageBase64,
      mime_type: mimeType,
      resolution: 'medium',
    },
  ];

  if (notes) {
    inputBlocks.push({
      type: 'text',
      text: `Farmer context: ${notes.slice(0, 300)}`,
    });
  }

  const decisionResult = await withTimeout(
    decisionsAi.decisions.create({
      model: DECISIONS_MODEL,
      input: inputBlocks,
      questions: {
        is_plant_or_soil: {
          type: 'noul',
          instructions: 'Does this image clearly show a plant leaf, stem, crop, or soil sample?',
          criteria: {
            true_description: 'A plant leaf, stem, whole crop/plant, or agricultural/garden soil sample is clearly visible.',
            false_description: 'Unrelated object, person, indoor furniture, blank/blurry photo, or no plant/soil visible.',
          },
        },
        sample_type: {
          type: 'choice',
          instructions: 'Classify this agricultural photo into leaf, stem, soil, or other.',
          criteria: {
            leaf: 'Plant foliage or leaves (spots, curling, yellowing, pests on leaves).',
            stem: 'Plant stem, branch, or stem collar base.',
            soil: 'Garden or farm soil texture, moisture, or root-zone dirt.',
            other: 'Not a plant leaf, stem, or soil sample.',
          },
        },
        severity_rubric: {
          type: 'score',
          instructions: 'Rate agricultural risk across 3 severity levels from healthy/minor to severe crop threat.',
          criteria: SEVERITY_RUBRIC_CRITERIA,
        },
      },
    }),
    REQUEST_TIMEOUT_MS
  );

  const answers = decisionResult.answers;
  if (!answers) {
    throw new Error('Decisions API returned empty answers');
  }

  const isPlantAnswer = answers.is_plant_or_soil;
  const sampleTypeAnswer = answers.sample_type;
  const severityAnswer = answers.severity_rubric;

  if (
    isPlantAnswer?.type !== 'noul' ||
    sampleTypeAnswer?.type !== 'choice' ||
    severityAnswer?.type !== 'score'
  ) {
    throw new Error('Unexpected Decisions API answer format');
  }

  const sampleChoice =
    sampleTypeAnswer.choice === 'leaf' ||
    sampleTypeAnswer.choice === 'stem' ||
    sampleTypeAnswer.choice === 'soil'
      ? sampleTypeAnswer.choice
      : 'other';

  const normalizedSeverityScore = severityAnswer.score / (SEVERITY_RUBRIC_CRITERIA.length - 1);

  return {
    isPlantNoul: isPlantAnswer.noul,
    sampleTypeChoice: sampleChoice as 'leaf' | 'stem' | 'soil' | 'other',
    sampleTypeConfidence: sampleTypeAnswer.confidence,
    normalizedSeverityScore,
    requiresHumanReview: sampleTypeAnswer.confidence < 0.75 || normalizedSeverityScore > 0.7,
  };
}

async function runDiagnosisWithModel(
  ai: GoogleGenAI,
  model: string,
  imageBase64: string,
  mimeType: string,
  language: Language,
  notes: string,
  detectedSampleType: 'leaf' | 'stem' | 'soil'
) {
  const targetLangDescription = LANGUAGE_NAME_MAP[language];
  const systemInstruction = `You are an expert Indian Krishi Vigyan Kendra (KVK) agronomist and soil scientist helping Indian farmers, terrace gardeners, and agriculture workers.
Pre-screening indicates this photo is primarily a ${detectedSampleType} sample. Focus your agricultural analysis on this ${detectedSampleType} sample while considering surrounding plant/soil clues.
Provide accurate diagnosis, severity assessment, visible symptoms, practical Indian organic/home remedies (like 1500 ppm Neem oil spray, fermented sour buttermilk/chhaas spray, wood ash, vermicompost, Trichoderma viride, Jeevamrut), targeted KVK-aligned agricultural treatments, preventive care tips, and a 3-milestone 7-day recovery plan (Day 1, Day 3, Day 7).
CRITICAL: All user-facing text fields MUST be written strictly in ${targetLangDescription}, except the enum fields 'sampleType' ('leaf'|'stem'|'soil'|'plant'), 'severity' ('Low'|'Moderate'|'High'), and recoveryPlan[].day ('Day 1'|'Day 3'|'Day 7'). Keep language warm, practical, and easy to understand aloud.`;

  const userPrompt = notes
    ? `Analyze this ${detectedSampleType} photo. Farmer's extra context: "${notes.slice(0, 400)}". Respond strictly in ${targetLangDescription} as JSON.`
    : `Analyze this ${detectedSampleType} photo and provide complete KVK diagnosis and care plan strictly in ${targetLangDescription} as JSON.`;

  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          { text: userPrompt },
        ],
      },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: DIAGNOSIS_RESPONSE_SCHEMA,
      },
    }),
    REQUEST_TIMEOUT_MS
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error(`Empty response from ${model}`);
  }
  const parsed = JSON.parse(rawText) as Record<string, unknown>;
  return normalizeDiagnosisPayload(parsed, language);
}

async function runChatWithModel(
  ai: GoogleGenAI,
  model: string,
  message: string,
  language: Language,
  diagnosisContext: Record<string, unknown> | null | undefined,
  history: Array<{ role: 'user' | 'model'; text: string }>
) {
  const targetLangDescription = LANGUAGE_NAME_MAP[language];
  const contextBlock = diagnosisContext
    ? `\nCurrent Active Diagnosis on Farmer's Screen:\n- Sample: ${diagnosisContext.cropOrSampleName ?? 'Unknown'}\n- Issue: ${diagnosisContext.issueName ?? 'Unknown'}\n- Severity: ${diagnosisContext.severity ?? 'Moderate'}\n- Summary: ${diagnosisContext.summary ?? ''}\n- Organic Remedy: ${
        (diagnosisContext.organicRemedy as Record<string, unknown> | undefined)?.title ?? ''
      } (${(diagnosisContext.organicRemedy as Record<string, unknown> | undefined)?.ingredients ?? ''})`
    : '\nNo scan result is currently loaded yet; answer general Indian crop, terrace garden, pest, and soil questions.';

  const systemInstruction = `You are PaudhaMitra, a warm, respectful Indian Krishi Vigyan Kendra (KVK) agronomist speaking directly with an Indian farmer or terrace gardener.
Reply strictly in ${targetLangDescription}.
Keep answers concise (2 to 4 short, clear sentences), warm, and immediately actionable with Indian measurements (ml/liter, grams, household spoons).
Do NOT use markdown symbols like **, ##, or bullet asterisks because your answer is read aloud via text-to-speech.${contextBlock}`;

  const recentHistory = history.slice(-6).map((item) => ({
    role: item.role === 'model' ? 'model' : 'user',
    parts: [{ text: String(item.text).slice(0, 600) }],
  }));

  const response = await withTimeout(
    ai.models.generateContent({
      model,
      contents: [
        ...recentHistory,
        {
          role: 'user',
          parts: [{ text: message.slice(0, 800) }],
        },
      ],
      config: {
        systemInstruction,
      },
    }),
    REQUEST_TIMEOUT_MS
  );

  const replyText = (response.text ?? '').trim();
  if (!replyText) {
    throw new Error(`Empty chat response from ${model}`);
  }
  return replyText;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/diagnose', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const language = sanitizeLanguage(body.language);
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    let imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    let mimeType =
      typeof body.mimeType === 'string' && body.mimeType.startsWith('image/')
        ? body.mimeType
        : 'image/jpeg';

    if (imageBase64.startsWith('data:')) {
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(imageBase64);
      if (match) {
        mimeType = match[1];
        imageBase64 = match[2];
      }
    }

    if (!imageBase64) {
      return res.status(400).json({ error: 'Image data is required.' });
    }

    const ai = getAiClient();
    const decisionsAi = getDecisionsClient();
    if (!ai || !decisionsAi) {
      return res.status(503).json({ error: 'Network error, please try again.' });
    }

    let gate: Awaited<ReturnType<typeof runDecisionGate>>;
    try {
      gate = await runDecisionGate(decisionsAi, imageBase64, mimeType, notes);
    } catch (gateErr) {
      console.error('[diagnose] Decisions API gate failed:', gateErr);
      return res.status(503).json({ error: 'Network error, please try again.' });
    }

    if (gate.isPlantNoul < 0.5 || gate.sampleTypeChoice === 'other') {
      return res.json({
        gated: true,
        gateMessage: INVALID_PHOTO_GATE_MESSAGES[language],
        decisionMetadata: {
          sampleType: gate.sampleTypeChoice,
          confidence: gate.sampleTypeConfidence,
          requiresHumanReview: gate.requiresHumanReview,
        },
      });
    }

    const decisionMetadata = {
      sampleType: gate.sampleTypeChoice,
      confidence: gate.sampleTypeConfidence,
      requiresHumanReview: gate.requiresHumanReview,
    };

    try {
      const result = await runDiagnosisWithModel(
        ai,
        PRIMARY_MODEL,
        imageBase64,
        mimeType,
        language,
        notes,
        gate.sampleTypeChoice
      );
      return res.json({ ...result, source: PRIMARY_MODEL, decisionMetadata });
    } catch (primaryErr) {
      console.warn(`[diagnose] ${PRIMARY_MODEL} failed, falling back to ${FALLBACK_MODEL}:`, primaryErr);
      try {
        const fallbackResult = await runDiagnosisWithModel(
          ai,
          FALLBACK_MODEL,
          imageBase64,
          mimeType,
          language,
          notes,
          gate.sampleTypeChoice
        );
        return res.json({ ...fallbackResult, source: FALLBACK_MODEL, decisionMetadata });
      } catch (secondaryErr) {
        console.error('[diagnose] Both live models failed:', secondaryErr);
        return res.status(503).json({ error: 'Network error, please try again.' });
      }
    }
  });

  app.post('/api/chat', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const language = sanitizeLanguage(body.language);
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const diagnosisContext =
      body.diagnosisContext && typeof body.diagnosisContext === 'object'
        ? (body.diagnosisContext as Record<string, unknown>)
        : null;
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role: 'user' | 'model'; text: string }>)
      : [];

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'Network error, please try again.' });
    }

    try {
      const reply = await runChatWithModel(
        ai,
        PRIMARY_MODEL,
        message,
        language,
        diagnosisContext,
        history
      );
      return res.json({ reply, source: PRIMARY_MODEL });
    } catch (primaryErr) {
      console.warn(`[chat] ${PRIMARY_MODEL} failed, falling back to ${FALLBACK_MODEL}:`, primaryErr);
      try {
        const reply = await runChatWithModel(
          ai,
          FALLBACK_MODEL,
          message,
          language,
          diagnosisContext,
          history
        );
        return res.json({ reply, source: FALLBACK_MODEL });
      } catch (secondaryErr) {
        console.error('[chat] Both live models failed:', secondaryErr);
        return res.status(503).json({ error: 'Network error, please try again.' });
      }
    }
  });

  app.post('/api/tts', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const language = sanitizeLanguage(body.language);
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';

    if (!rawText) {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'Speech service unavailable.' });
    }

    const cleanText = rawText
      .replace(/[*#_`~>]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 3500);

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: TTS_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: cleanText,
                  speechMetadata: {
                    style: TTS_STYLE_MAP[language],
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Charon' },
              },
            },
          },
        }),
        TTS_TIMEOUT_MS
      );

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => Boolean(p.inlineData?.data));
      const base64Audio = audioPart?.inlineData?.data;
      const mimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        throw new Error('TTS model returned no audio data');
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType,
        model: TTS_MODEL,
      });
    } catch (ttsErr) {
      console.error(`[tts] ${TTS_MODEL} failed:`, ttsErr);
      return res.status(503).json({ error: 'Unable to generate speech right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PaudhaMitra server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PaudhaMitra server:', err);
  process.exit(1);
});
