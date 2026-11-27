import { useState } from 'react';
import { ChevronDown, ChevronUp, History, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { DiagnosisResult, Language } from '../types';

interface HistoryAndFooterProps {
  language: Language;
  history: DiagnosisResult[];
  onSelectHistoryItem: (item: DiagnosisResult) => void;
  onClearHistory: () => void;
}

export function HistoryAndFooter({
  language,
  history,
  onSelectHistoryItem,
  onClearHistory,
}: HistoryAndFooterProps) {
  const t = UI_STRINGS[language];
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <footer className="w-full space-y-4">
      <div className="w-full overflow-hidden rounded-2xl border border-emerald-900/12 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F4FBF7]"
        >
          <div className="flex items-center gap-2.5">
            <History className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
            <span className="text-sm font-bold text-[#143D29]">
              {t.historyTitle} ({history.length})
            </span>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-[#143D29]/70" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#143D29]/70" aria-hidden="true" />
          )}
        </button>

        {isExpanded && (
          <div className="border-t border-emerald-900/10 p-4">
            {history.length === 0 ? (
              <p className="text-xs text-[#143D29]/70 sm:text-sm">{t.historyEmpty}</p>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectHistoryItem(item)}
                      className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-emerald-900/10 bg-[#FAFDFB] p-2.5 text-left transition-colors hover:border-emerald-700/30 hover:bg-[#F4FBF7]"
                    >
                      {item.thumbnailDataUrl ? (
                        <img
                          src={item.thumbnailDataUrl}
                          alt={item.cropOrSampleName}
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-[#143D29]">
                          🌱
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#143D29]">
                          {item.issueName}
                        </p>
                        <p className="truncate text-xs text-[#143D29]/70">
                          {item.cropOrSampleName} · {item.severityLabel} ·{' '}
                          {new Date(item.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.historyClearBtn}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        aria-label="PaudhaMitra AI technology stack"
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-emerald-900/10 bg-white/85 px-3.5 py-2.5 text-center text-[11px] font-medium text-[#143D29]/75 sm:text-xs"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-700/80" aria-hidden="true" />
        <span>Routed by Gemini Decision 1</span>
        <span aria-hidden="true" className="text-[#143D29]/35">•</span>
        <span>Diagnosed by Gemini 4 Hydrogen</span>
        <span aria-hidden="true" className="text-[#143D29]/35">•</span>
        <span>Voice by Gemini 3.8 TTS</span>
        <span aria-hidden="true" className="text-[#143D29]/35">•</span>
        <span>Art by Nano Banana 2.1</span>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-900/10 bg-[#F4FBF7] px-4 py-3.5 text-xs leading-relaxed text-[#143D29]/80">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" aria-hidden="true" />
        <p>{t.footerAdvisory}</p>
      </div>
    </footer>
  );
}
