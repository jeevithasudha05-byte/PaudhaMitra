import { useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, Mic, MicOff, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { SPEECH_LANG_MAP, UI_STRINGS } from '../i18n';
import type { Language, PresetId } from '../types';
import { compressImageFile, urlToCompressedImage } from '../utils/speech';

export interface SelectedPhotoState {
  dataUrl: string;
  base64: string;
  mimeType: string;
  thumbnailDataUrl: string;
  presetId?: PresetId;
}

const SAMPLE_PRESETS: Array<{ id: PresetId; imageUrl: string }> = [
  { id: 'tomato_spots', imageUrl: '/src/assets/images/sample_tomato_leaf_1795758592690.jpg' },
  { id: 'chili_curl', imageUrl: '/src/assets/images/sample_chili_leaf_1795758594094.jpg' },
  { id: 'lemon_yellow', imageUrl: '/src/assets/images/sample_lemon_leaf_1795758593958.jpg' },
  { id: 'stem_soil', imageUrl: '/src/assets/images/sample_stem_soil_1795758593818.jpg' },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface DiagnosticUploadCardProps {
  language: Language;
  selectedPhoto: SelectedPhotoState | null;
  onSelectPhoto: (photo: SelectedPhotoState | null) => void;
  notes: string;
  onChangeNotes: (val: string) => void;
  isDiagnosing: boolean;
  errorMessage: string | null;
  gateMessage?: string | null;
  canRetry?: boolean;
  onDiagnose: () => void;
}

export function DiagnosticUploadCard({
  language,
  selectedPhoto,
  onSelectPhoto,
  notes,
  onChangeNotes,
  isDiagnosing,
  errorMessage,
  gateMessage = null,
  canRetry = false,
  onDiagnose,
}: DiagnosticUploadCardProps) {
  const t = UI_STRINGS[language];
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [loadingSampleId, setLoadingSampleId] = useState<PresetId | null>(null);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onSelectPhoto({ ...compressed, presetId: undefined });
    } catch {
      // Fallback: ignore invalid file
    }
  };

  const handlePickPreset = async (presetId: PresetId, imageUrl: string) => {
    setLoadingSampleId(presetId);
    try {
      const compressed = await urlToCompressedImage(imageUrl);
      onSelectPhoto({ ...compressed, presetId });
    } catch {
      // If compression fails, keep clean feedback
    } finally {
      setLoadingSampleId(null);
    }
  };

  const toggleNotesVoiceInput = () => {
    setVoiceWarning(null);
    if (isVoiceListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsVoiceListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceWarning(t.voiceUnsupported);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = SPEECH_LANG_MAP[language];
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let spoken = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        spoken += event.results[i][0].transcript;
      }
      const trimmed = spoken.trim();
      if (trimmed) {
        onChangeNotes(notes ? `${notes.trim()} ${trimmed}` : trimmed);
      }
    };

    recognition.onerror = () => {
      setIsVoiceListening(false);
    };

    recognition.onend = () => {
      setIsVoiceListening(false);
    };

    recognitionRef.current = recognition;
    setIsVoiceListening(true);
    try {
      recognition.start();
    } catch {
      setIsVoiceListening(false);
    }
  };

  return (
    <section
      id="diagnostic-upload-card"
      aria-labelledby="upload-card-title"
      className="w-full rounded-2xl border border-emerald-900/12 bg-white p-4 shadow-sm sm:p-6"
    >
      <div className="space-y-4">
        <div>
          <h2 id="upload-card-title" className="text-lg font-extrabold text-[#143D29] sm:text-xl">
            {t.uploadTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#143D29]/75 sm:text-sm">
            {t.uploadHelper}
          </p>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {!selectedPhoto ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-[#1B4332]/20 bg-[#F4FBF7] px-3 py-3 text-sm font-bold text-[#143D29] transition-colors hover:bg-emerald-100/70 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              <Camera className="h-5 w-5 shrink-0 text-[#1B4332]" aria-hidden="true" />
              <span className="truncate">{t.takePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-emerald-900/15 bg-white px-3 py-3 text-sm font-bold text-[#143D29] transition-colors hover:bg-emerald-50 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              <ImagePlus className="h-5 w-5 shrink-0 text-[#1B4332]" aria-hidden="true" />
              <span className="truncate">{t.uploadImageBtn}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-emerald-900/15 bg-emerald-50/40">
              <img
                src={selectedPhoto.dataUrl}
                alt="Selected plant or soil sample preview"
                referrerPolicy="no-referrer"
                className="max-h-64 w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-900/15 bg-[#F4FBF7] px-3 py-2 text-xs font-bold text-[#143D29] transition-colors hover:bg-emerald-100/70"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.retakeReplaceBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectPhoto(null)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-800 transition-colors hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.clearPhotoBtn}</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2 border-t border-emerald-900/10 pt-3">
          <p className="text-xs font-semibold text-[#143D29]/80">{t.samplePresetsTitle}</p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = selectedPhoto?.presetId === preset.id;
              const isBusy = loadingSampleId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handlePickPreset(preset.id, preset.imageUrl)}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                    isSelected
                      ? 'border-[#1B4332] bg-[#E6F4EA] ring-1 ring-[#1B4332]'
                      : 'border-emerald-900/15 bg-[#FAFDFB] hover:border-emerald-700/40'
                  }`}
                >
                  <div className="relative h-20 w-full overflow-hidden bg-emerald-100">
                    <img
                      src={preset.imageUrl}
                      alt={t.presets[preset.id]}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                    {isBusy && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Loader2 className="h-5 w-5 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <span className="line-clamp-2 px-2.5 py-2 text-xs font-semibold leading-snug text-[#143D29]">
                    {t.presets[preset.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5 border-t border-emerald-900/10 pt-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="farmer-notes" className="text-xs font-semibold text-[#143D29]/85">
              {t.notesLabel}
            </label>
            <button
              type="button"
              onClick={toggleNotesVoiceInput}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isVoiceListening
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-emerald-900/15 bg-[#F4FBF7] text-[#143D29] hover:bg-emerald-100/70'
              }`}
            >
              {isVoiceListening ? (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isVoiceListening ? t.voiceListeningBtn : t.voiceInputBtn}</span>
            </button>
          </div>
          <textarea
            id="farmer-notes"
            rows={2}
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder={t.notesPlaceholder}
            className="w-full rounded-xl border border-emerald-900/15 bg-[#FAFDFB] px-3 py-2.5 text-sm text-[#143D29] placeholder:text-[#143D29]/45 focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
          {voiceWarning && <p className="text-xs text-amber-800">{voiceWarning}</p>}
        </div>

        {gateMessage && (
          <div
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-950 sm:text-sm"
          >
            {gateMessage}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 sm:text-sm"
          >
            <span>{errorMessage}</span>
            {canRetry && (
              <button
                type="button"
                disabled={isDiagnosing}
                onClick={onDiagnose}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-rose-800 disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.retryBtn}</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={isDiagnosing}
          onClick={onDiagnose}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-base font-bold text-white shadow-sm transition-all hover:bg-[#143D29] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
        >
          {isDiagnosing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t.diagnosingBtn}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>{t.diagnoseBtn}</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
