import { useState } from 'react';
import { Camera, CheckCircle2, MessageCircle, Sprout } from 'lucide-react';
import { LANGUAGE_OPTIONS, UI_STRINGS } from '../i18n';
import type { Language } from '../types';

const HERO_IMAGE_URL = '/src/assets/images/hero_farmers_scene_1795761686381.jpg';

const MORNING_POLLEN_SPECKS = [
  { left: '14%', top: '72%', size: 4, delay: '-1.2s', duration: '7.2s', alt: false },
  { left: '24%', top: '52%', size: 3, delay: '-4.1s', duration: '8.4s', alt: true },
  { left: '36%', top: '66%', size: 5, delay: '-2.6s', duration: '6.8s', alt: false },
  { left: '48%', top: '42%', size: 3.5, delay: '-5.4s', duration: '7.8s', alt: true },
  { left: '58%', top: '58%', size: 4.5, delay: '-0.8s', duration: '6.4s', alt: false },
  { left: '68%', top: '34%', size: 4, delay: '-3.5s', duration: '8.2s', alt: true },
  { left: '78%', top: '48%', size: 3, delay: '-6.0s', duration: '7.4s', alt: false },
  { left: '86%', top: '64%', size: 4, delay: '-2.0s', duration: '9.0s', alt: true },
  { left: '42%', top: '78%', size: 3.5, delay: '-4.8s', duration: '7.0s', alt: false },
];

interface HeroSectionProps {
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onStartCheck: () => void;
}

export function HeroSection({
  language,
  onSelectLanguage,
  onStartCheck,
}: HeroSectionProps) {
  const t = UI_STRINGS[language];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section aria-label="Welcome" className="w-full space-y-4">
      <div
        className="w-full overflow-hidden rounded-2xl border border-emerald-900/12 p-4 shadow-sm sm:p-6"
        style={{
          background: 'linear-gradient(145deg, #F4FBF7 0%, #E6F4EA 100%)',
        }}
      >
        <div className="space-y-4">
          <div className="inline-flex max-w-full items-center rounded-full border border-emerald-900/15 bg-white/85 px-3 py-1 text-xs font-semibold text-[#143D29]">
            <span className="truncate">{t.heroTicker}</span>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-emerald-800">{t.heroGreeting}</p>
            <h1
              className="text-2xl font-extrabold tracking-tight text-[#143D29] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {t.heroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[#143D29]/85 sm:text-base">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="relative aspect-video max-h-52 w-full overflow-hidden rounded-xl border border-emerald-900/10 bg-emerald-100/60 sm:max-h-72">
            {!imgFailed ? (
              <>
                <img
                  src={HERO_IMAGE_URL}
                  alt="3D Pixar-inspired Indian terraced farm at golden sunrise with a woman farmer in a colorful saree and a male farmer in a traditional turban and kurta tending tomatoes and marigolds"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="animate-hero-ken-burns h-full w-full object-cover object-[center_32%]"
                />
                {/* Soft pulsing warm sunbeam flare across the top-right horizon */}
                <div
                  aria-hidden="true"
                  className="animate-hero-sun-flare pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 67% 19%, rgba(255, 240, 175, 0.52) 0%, rgba(255, 205, 92, 0.24) 26%, rgba(255, 185, 65, 0.08) 48%, rgba(255, 255, 255, 0) 72%)',
                  }}
                />
                {/* Animated floating golden morning pollen & sunlight particles */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  {MORNING_POLLEN_SPECKS.map((speck, idx) => (
                    <span
                      key={idx}
                      className={`absolute rounded-full bg-amber-100 ${
                        speck.alt ? 'animate-hero-pollen-alt' : 'animate-hero-pollen'
                      }`}
                      style={{
                        left: speck.left,
                        top: speck.top,
                        width: `${speck.size}px`,
                        height: `${speck.size}px`,
                        animationDelay: speck.delay,
                        animationDuration: speck.duration,
                        boxShadow: '0 0 8px 2px rgba(253, 224, 71, 0.8)',
                      }}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-44 w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-emerald-100 via-lime-50 to-amber-50 p-4 text-center text-[#143D29]">
                <Sprout className="h-10 w-10 text-emerald-700" aria-hidden="true" />
                <span className="text-sm font-semibold">PaudhaMitra Garden &amp; Crop Care</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#143D29]/75">{t.heroChooseLang}</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {LANGUAGE_OPTIONS.map((opt) => {
                const isActive = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onSelectLanguage(opt.code)}
                    className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                      isActive
                        ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                        : 'border-emerald-900/15 bg-white/90 text-[#143D29] hover:border-emerald-700/40 hover:bg-white'
                    }`}
                  >
                    <span className="text-sm font-bold leading-tight">{opt.cardNative}</span>
                    <span
                      className={`text-[11px] leading-tight ${
                        isActive ? 'text-emerald-100' : 'text-[#143D29]/65'
                      }`}
                    >
                      {opt.cardEnglish}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white/80 px-3 py-2 text-xs font-semibold text-[#143D29]">
              <span className="truncate">{t.featureScan}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white/80 px-3 py-2 text-xs font-semibold text-[#143D29]">
              <span className="truncate">{t.featureOrganic}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-emerald-900/10 bg-white/80 px-3 py-2 text-xs font-semibold text-[#143D29]">
              <span className="truncate">{t.featureWhatsapp}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartCheck}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-base font-bold text-white shadow-sm transition-transform hover:bg-[#143D29] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <span>{t.heroCta}</span>
          </button>
        </div>
      </div>

      <div className="w-full rounded-2xl border border-emerald-900/12 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="mb-3 text-base font-bold text-[#143D29]">{t.howItWorksTitle}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl bg-[#F4FBF7] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] text-white">
              <Camera className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#143D29]">{t.howStep1Title}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#143D29]/75">{t.howStep1Desc}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F4FBF7] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] text-white">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#143D29]">{t.howStep2Title}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#143D29]/75">{t.howStep2Desc}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F4FBF7] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] text-white">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#143D29]">{t.howStep3Title}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#143D29]/75">{t.howStep3Desc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
