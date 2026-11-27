import { Sprout } from 'lucide-react';
import { LANGUAGE_OPTIONS, UI_STRINGS } from '../i18n';
import type { Language } from '../types';

interface HeaderProps {
  language: Language;
  onSelectLanguage: (lang: Language) => void;
}

export function Header({ language, onSelectLanguage }: HeaderProps) {
  const t = UI_STRINGS[language];

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-[#FAFDFB]/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-emerald-100 shadow-sm">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-extrabold tracking-tight text-[#143D29] sm:text-lg">
              PaudhaMitra
            </span>
            <p className="hidden min-[400px]:block text-[11px] leading-tight text-emerald-900/75">
              {t.headerSubtitle}
            </p>
          </div>
        </div>

        <nav
          aria-label="Language switcher"
          className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-900/15 bg-emerald-50/90 p-1"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelectLanguage(opt.code)}
                aria-pressed={isActive}
                className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                  isActive
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'text-[#143D29]/80 hover:bg-emerald-100 hover:text-[#143D29]'
                }`}
              >
                {opt.pillLabel}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
