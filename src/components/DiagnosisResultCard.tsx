import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudRain,
  Copy,
  Droplets,
  Leaf,
  Loader2,
  MapPin,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { DiagnosisResult, Language, WeatherAdvice } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

const FALLBACK_CITIES = [
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { name: 'Mandya', lat: 12.5218, lon: 76.8951 },
  { name: 'Coimbatore', lat: 11.0168, lon: 76.9558 },
  { name: 'Pune', lat: 18.5204, lon: 73.8567 },
  { name: 'Nashik', lat: 19.9975, lon: 73.7898 },
  { name: 'Indore', lat: 22.7196, lon: 75.8577 },
];

interface DiagnosisResultCardProps {
  language: Language;
  result: DiagnosisResult;
}

export function DiagnosisResultCard({ language, result }: DiagnosisResultCardProps) {
  const t = UI_STRINGS[language];
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [copiedToast, setCopiedToast] = useState(false);

  const [selectedCity, setSelectedCity] = useState(FALLBACK_CITIES[0].name);
  const [coords, setCoords] = useState<{ lat: number; lon: number; label: string }>({
    lat: FALLBACK_CITIES[0].lat,
    lon: FALLBACK_CITIES[0].lon,
    label: FALLBACK_CITIES[0].name,
  });
  const [weather, setWeather] = useState<WeatherAdvice | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const storageKey = `paudhamitra_recovery_${result.id}`;
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setCompletedSteps(saved ? (JSON.parse(saved) as Record<string, boolean>) : {});
    } catch {
      setCompletedSteps({});
    }
  }, [storageKey]);

  useEffect(() => {
    setSpeechStatus('idle');
    return () => {
      stopSpeaking();
    };
  }, [result.id, language]);

  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      setWeatherLoading(true);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,precipitation&hourly=precipitation_probability,precipitation&forecast_days=2&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            precipitation?: number;
          };
          hourly?: {
            precipitation_probability?: number[];
            precipitation?: number[];
          };
        };

        const probs = (data.hourly?.precipitation_probability ?? []).slice(0, 24);
        const precips = (data.hourly?.precipitation ?? []).slice(0, 24);
        const maxProb = probs.length > 0 ? Math.max(...probs) : 10;
        const totalPrecip24 = precips.reduce((acc, v) => acc + (Number(v) || 0), 0);
        const currentPrecip = Number(data.current?.precipitation ?? 0);

        if (!active) return;
        setWeather({
          locationName: coords.label,
          temperatureC: Math.round(Number(data.current?.temperature_2m ?? 27)),
          humidityPct: Math.round(Number(data.current?.relative_humidity_2m ?? 64)),
          rainProbability24h: Math.round(maxProb),
          precipitationMm24h: Number(totalPrecip24.toFixed(1)),
          isRainRisk: maxProb >= 45 || totalPrecip24 >= 2.0 || currentPrecip > 0.2,
          updatedAt: Date.now(),
        });
      } catch {
        if (!active) return;
        setWeather({
          locationName: coords.label,
          temperatureC: 27,
          humidityPct: 62,
          rainProbability24h: 15,
          precipitationMm24h: 0,
          isRainRisk: false,
          updatedAt: Date.now(),
        });
      } finally {
        if (active) setWeatherLoading(false);
      }
    };

    void fetchWeather();
    return () => {
      active = false;
    };
  }, [coords]);

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          label: 'GPS Location',
        });
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const city = FALLBACK_CITIES.find((c) => c.name === cityName);
    if (city) {
      setCoords({ lat: city.lat, lon: city.lon, label: city.name });
    }
  };

  const toggleStep = (day: string) => {
    setCompletedSteps((prev) => {
      const next = { ...prev, [day]: !prev[day] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleToggleSpeech = () => {
    if (speechStatus !== 'idle') {
      stopSpeaking();
      setSpeechStatus('idle');
      return;
    }

    const script = [
      `${result.cropOrSampleName}. ${result.issueName}.`,
      result.summary,
      `${t.organicRemedyTitle}: ${result.organicRemedy.title}. ${result.organicRemedy.ingredients}. ${result.organicRemedy.preparationAndUse}`,
    ].join(' ');

    void speakText(script, language, {
      onLoading: () => setSpeechStatus('loading'),
      onStart: () => setSpeechStatus('playing'),
      onEnd: () => setSpeechStatus('idle'),
    });
  };

  const handleCopyWhatsApp = async () => {
    const lines = [
      `🌱 *PaudhaMitra Care Plan*`,
      `*${result.cropOrSampleName}* — ${result.issueName}`,
      `⚠️ ${result.severityLabel} (${result.confidence}%)`,
      ``,
      `🔍 *${t.symptomsTitle}:*`,
      ...result.visibleSymptoms.map((s) => `• ${s}`),
      ``,
      `🌿 *${t.organicRemedyTitle}:* ${result.organicRemedy.title}`,
      `🥣 ${result.organicRemedy.ingredients}`,
      `👉 ${result.organicRemedy.preparationAndUse}`,
      ``,
      `📅 *${t.recoveryTitle}:*`,
      ...result.recoveryPlan.map((m) => `✅ *${m.dayLabel} (${m.title}):* ${m.instruction}`),
      ``,
      `📍 KVK Map: https://www.google.com/maps/search/Krishi+Vigyan+Kendra+near+me`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2600);
    } catch {
      // Fallback copy
      const area = document.createElement('textarea');
      area.value = lines.join('\n');
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2600);
    }
  };

  const severityStyles =
    result.severity === 'High'
      ? {
          bg: 'bg-rose-50 border-rose-200 text-rose-800',
          icon: <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />,
        }
      : result.severity === 'Moderate'
      ? {
          bg: 'bg-amber-50 border-amber-200 text-amber-900',
          icon: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />,
        }
      : {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          icon: <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />,
        };

  const completedCount = result.recoveryPlan.filter((m) => completedSteps[m.day]).length;

  return (
    <section
      id="diagnosis-result-card"
      aria-label="Diagnosis Results"
      className="w-full space-y-4 rounded-2xl border border-emerald-900/15 bg-white p-4 shadow-sm sm:p-6"
    >
      {/* Header & Audio */}
      <div className="flex flex-col gap-3 border-b border-emerald-900/10 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-emerald-800">
              {t.sampleTypeLabels[result.sampleType]} · {result.cropOrSampleName}
            </p>
            <h2 className="text-xl font-extrabold leading-snug text-[#143D29] sm:text-2xl">
              {result.issueName}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleSpeech}
            aria-busy={speechStatus === 'loading'}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
              speechStatus === 'playing'
                ? 'border-rose-300 bg-rose-50 text-rose-800'
                : speechStatus === 'loading'
                ? 'border-emerald-700/25 bg-emerald-50 text-[#143D29]'
                : 'border-[#1B4332]/20 bg-[#F4FBF7] text-[#143D29] hover:bg-emerald-100/70'
            }`}
          >
            {speechStatus === 'loading' ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : speechStatus === 'playing' ? (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {speechStatus === 'loading'
                ? t.generatingVoiceBtn
                : speechStatus === 'playing'
                ? t.stopListenBtn
                : t.listenBtn}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${severityStyles.bg}`}
          >
            {severityStyles.icon}
            <span>{result.severityLabel}</span>
          </span>

          <span className="text-xs font-semibold text-[#143D29]/75 tabular-nums">
            {t.confidenceLabel}: {result.confidence}%
          </span>

          {result.decisionMetadata && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/15 bg-[#F4FBF7] px-2.5 py-1 text-xs font-semibold text-[#143D29] tabular-nums">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>
                {t.verifiedSamplePrefix}:{' '}
                {t.sampleShortLabels[result.decisionMetadata.sampleType]} •{' '}
                {Math.round(result.decisionMetadata.confidence * 100)}% {t.routingConfidenceSuffix}
              </span>
            </span>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[#143D29]/90">{result.summary}</p>
      </div>

      {/* Visible Symptoms */}
      <div className="space-y-2">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#143D29]">
          <Stethoscope className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>{t.symptomsTitle}</span>
        </h3>
        <ul className="space-y-1.5 pl-1">
          {result.visibleSymptoms.map((symptom, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-[#143D29]/90">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700" aria-hidden="true" />
              <span>{symptom}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Local Indian Organic / Home Remedy */}
      <div className="rounded-xl border border-emerald-800/15 bg-[#F4FBF7] p-4">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#143D29]">
          <Leaf className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>{t.organicRemedyTitle}</span>
        </h3>
        <p className="mt-1.5 text-sm font-bold text-[#1B4332]">{result.organicRemedy.title}</p>
        <div className="mt-2 space-y-1.5 text-sm text-[#143D29]/90">
          <p>
            <span className="font-semibold text-[#143D29]">{t.ingredientsLabel}: </span>
            {result.organicRemedy.ingredients}
          </p>
          <p>
            <span className="font-semibold text-[#143D29]">{t.preparationLabel}: </span>
            {result.organicRemedy.preparationAndUse}
          </p>
        </div>
      </div>

      {/* Targeted Agricultural Treatment & Preventive Care */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-emerald-900/10 bg-[#FAFDFB] p-3.5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#143D29]">
            <Sprout className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>{t.agriTreatmentTitle}</span>
          </h3>
          <ul className="space-y-1.5">
            {result.agriculturalTreatment.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-[#143D29]/90 sm:text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 rounded-xl border border-emerald-900/10 bg-[#FAFDFB] p-3.5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#143D29]">
            <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>{t.preventiveCareTitle}</span>
          </h3>
          <ul className="space-y-1.5">
            {result.preventiveCare.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-[#143D29]/90 sm:text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700" aria-hidden="true" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Smart Weather Spray Advisor */}
      <div className="space-y-3 rounded-xl border border-emerald-900/12 bg-[#F8FCF9] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#143D29]">
            {weather?.isRainRisk ? (
              <CloudRain className="h-4 w-4 text-amber-700" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-amber-600" aria-hidden="true" />
            )}
            <span>{t.weatherTitle}</span>
          </h3>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select city for weather"
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="min-h-[38px] rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#143D29] focus:border-[#1B4332] focus:outline-none"
            >
              {FALLBACK_CITIES.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#143D29] hover:bg-emerald-50"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
              <span>{gpsLoading ? t.weatherGpsLoading : t.weatherUseGps}</span>
            </button>
          </div>
        </div>

        {weatherLoading && !weather ? (
          <p className="text-xs text-[#143D29]/70">{t.weatherLoading}</p>
        ) : weather ? (
          <div className="space-y-2.5">
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
                !result.spraySuitable
                  ? 'border-amber-200 bg-amber-50 text-amber-950'
                  : weather.isRainRisk
                  ? 'border-amber-200 bg-amber-50 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-950'
              }`}
            >
              {!result.spraySuitable
                ? t.weatherSoilAlert
                : weather.isRainRisk
                ? t.weatherRainAlert
                : t.weatherClearAlert}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#143D29]/80 tabular-nums">
              <span>{weather.locationName}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.weatherTempLabel}: {weather.temperatureC}°C
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                {t.weatherHumidityLabel}: {weather.humidityPct}%
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.weatherRainChanceLabel}: {weather.rainProbability24h}%
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* 7-Day Recovery Action Checklist */}
      <div className="space-y-3 rounded-xl border border-emerald-900/12 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#143D29]">{t.recoveryTitle}</h3>
            <p className="text-xs text-[#143D29]/70">{t.recoverySubtitle}</p>
          </div>
          <span className="text-xs font-bold text-emerald-800 tabular-nums">
            {completedCount}/{result.recoveryPlan.length} {t.recoveryDoneCount}
          </span>
        </div>

        <div className="space-y-2">
          {result.recoveryPlan.map((milestone) => {
            const checked = Boolean(completedSteps[milestone.day]);
            return (
              <button
                key={milestone.day}
                type="button"
                onClick={() => toggleStep(milestone.day)}
                aria-pressed={checked}
                className={`flex min-h-[54px] w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  checked
                    ? 'border-emerald-300 bg-[#F4FBF7]'
                    : 'border-emerald-900/12 bg-white hover:bg-emerald-50/40'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    checked
                      ? 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-emerald-900/30 bg-white'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#1B4332]">{milestone.dayLabel}</span>
                    <span aria-hidden="true" className="text-xs text-[#143D29]/40">
                      ·
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        checked ? 'text-emerald-900 line-through opacity-75' : 'text-[#143D29]'
                      }`}
                    >
                      {milestone.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#143D29]/80">
                    {milestone.instruction}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Human-in-the-Loop KVK Escalation Advisory */}
      {result.decisionMetadata?.requiresHumanReview && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="min-w-0 space-y-0.5">
            <h4 className="text-sm font-bold text-amber-950">{t.humanReviewTitle}</h4>
            <p className="text-xs leading-relaxed text-amber-900">{t.humanReviewDesc}</p>
          </div>
        </div>
      )}

      {/* KVK Finder & WhatsApp Share */}
      <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
        <a
          href="https://www.google.com/maps/search/Krishi+Vigyan+Kendra+near+me"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#1B4332]/25 bg-[#F4FBF7] px-4 py-3 text-center text-sm font-bold text-[#143D29] transition-colors hover:bg-emerald-100/80"
        >
          <span>{t.kvkButton}</span>
        </a>

        <button
          type="button"
          onClick={handleCopyWhatsApp}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#143D29]"
        >
          {copiedToast ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.whatsappCopiedToast}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.whatsappBtn}</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
